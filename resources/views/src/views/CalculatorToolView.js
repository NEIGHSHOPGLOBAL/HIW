import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView, ActivityIndicator, Platform } from 'react-native';
import { SPACE, MAX_WIDTH, formatINR } from '../theme/theme';
import { SITE_COLORS, SITE_TYPE } from '../theme/siteTheme';
import ToolTabs from '../components/Calculator/ToolTabs';
import Field from '../components/Calculator/Field';
import GenericForm from '../components/Calculator/GenericForm';
import RoomsEditor from '../components/Calculator/RoomsEditor';
import ResultsPanel from '../components/Calculator/ResultsPanel';
import { labelFor, GENERIC_TOOL_KEYS } from '../components/Calculator/toolDefs';
import { KITCHEN_FIELDS, PAINT_FIELDS, GENERIC_FIELDS } from '../components/Calculator/toolFieldConfigs';
import {
  getProject,
  saveRooms as apiSaveRooms,
  saveToolInputs,
  getBoq,
  createQuotation,
  getDashboard,
} from '../services/calculatorApi';

function upsertToolData(project, toolKey, entry) {
  if (!project) return project;
  const toolData = Array.isArray(project.toolData) ? [...project.toolData] : [];
  const idx = toolData.findIndex((t) => t.tool_key === toolKey);
  const next = { tool_key: toolKey, inputs: entry.inputs, results: entry.results };
  if (idx >= 0) toolData[idx] = next;
  else toolData.push(next);
  return { ...project, toolData };
}

export default function CalculatorToolView({ navigation, route }) {
  const id = route?.params?.id;
  const tool = route?.params?.tool || 'rooms';

  const [project, setProject] = useState(null);
  const [projectLoading, setProjectLoading] = useState(true);
  const [projectError, setProjectError] = useState(null);

  const [activeResults, setActiveResults] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);

  const [boq, setBoq] = useState(null);
  const [boqLoading, setBoqLoading] = useState(false);
  const [boqError, setBoqError] = useState(null);

  const [dashboard, setDashboard] = useState(null);
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [dashboardError, setDashboardError] = useState(null);

  const [quoteForm, setQuoteForm] = useState({
    firmBranding: '',
    discountPct: '0',
    gstPct: '18',
    stage1: '0.1',
    stage2: '0.4',
    stage3: '0.4',
    stage4: '0.1',
    extraItemsTotal: '0',
  });
  const [quoteSaving, setQuoteSaving] = useState(false);
  const [quoteError, setQuoteError] = useState(null);
  const [quoteResult, setQuoteResult] = useState(null);

  const loadProject = useCallback(async () => {
    if (!id) {
      setProjectLoading(false);
      return;
    }
    setProjectLoading(true);
    setProjectError(null);
    try {
      const data = await getProject(id);
      setProject(data);
    } catch (e) {
      setProjectError('Could not load this project. The calculator service may still be starting up — try again shortly.');
    } finally {
      setProjectLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadProject();
  }, [loadProject]);

  const currentToolData = useMemo(() => project?.toolData?.find((t) => t.tool_key === tool), [project, tool]);
  const roomsToolData = useMemo(() => project?.toolData?.find((t) => t.tool_key === 'rooms'), [project]);
  const paintInitialInputs = useMemo(
    () => ({
      wallAreaSqft: roomsToolData?.results?.netWallArea,
      ceilingAreaSqft: roomsToolData?.results?.ceilingArea,
      ...(currentToolData?.inputs || {}),
    }),
    [roomsToolData, currentToolData]
  );

  useEffect(() => {
    setActiveResults(currentToolData?.results || null);
    setSaveError(null);
  }, [tool, id, currentToolData]);

  const loadBoq = useCallback(async () => {
    if (!id) return;
    setBoqLoading(true);
    setBoqError(null);
    try {
      const data = await getBoq(id);
      setBoq(data);
    } catch (e) {
      setBoqError('Could not load the BOQ right now.');
    } finally {
      setBoqLoading(false);
    }
  }, [id]);

  const loadDashboard = useCallback(async () => {
    if (!id) return;
    setDashboardLoading(true);
    setDashboardError(null);
    try {
      const data = await getDashboard(id);
      setDashboard(data);
    } catch (e) {
      setDashboardError('Could not load the dashboard right now.');
    } finally {
      setDashboardLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (tool === 'boq' && id) loadBoq();
    if (tool === 'dashboard' && id) loadDashboard();
  }, [tool, id, loadBoq, loadDashboard]);

  const selectTool = (key) => {
    navigation?.setParams?.({ tool: key });
  };

  const handleRoomsSave = async (rooms) => {
    setSaving(true);
    setSaveError(null);
    try {
      const data = await apiSaveRooms(id, rooms);
      setActiveResults(data.results);
      setProject((prev) => (prev ? upsertToolData({ ...prev, rooms: data.rooms }, 'rooms', { inputs: { rooms: data.rooms }, results: data.results }) : prev));
    } catch (e) {
      setSaveError('Could not save rooms — please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleGenericSave = async (inputs) => {
    setSaving(true);
    setSaveError(null);
    try {
      const data = await saveToolInputs(id, tool, inputs);
      setActiveResults(data.results);
      setProject((prev) => (prev ? upsertToolData(prev, tool, data) : prev));
    } catch (e) {
      setSaveError('Could not save — please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleCreateQuotation = async () => {
    setQuoteSaving(true);
    setQuoteError(null);
    try {
      const payload = {
        firmBranding: quoteForm.firmBranding || undefined,
        discountPct: Number(quoteForm.discountPct) || 0,
        gstPct: Number(quoteForm.gstPct) || 0,
        stageSplit: [Number(quoteForm.stage1) || 0, Number(quoteForm.stage2) || 0, Number(quoteForm.stage3) || 0, Number(quoteForm.stage4) || 0],
        extraItemsTotal: Number(quoteForm.extraItemsTotal) || 0,
      };
      const data = await createQuotation(id, payload);
      setQuoteResult(data);
      setProject((prev) => (prev ? { ...prev, quotations: [...(prev.quotations || []), data] } : prev));
    } catch (e) {
      setQuoteError('Could not create the quotation — please try again.');
    } finally {
      setQuoteSaving(false);
    }
  };

  // ---- missing id guard -------------------------------------------------
  if (!id) {
    return (
      <View style={styles.root}>
        <TopBar navigation={navigation} projectName={null} />
        <View style={styles.centerPage}>
          <Text style={styles.centerTitle}>No project selected</Text>
          <Text style={[SITE_TYPE.body, styles.centerBody]}>Open a project from the Calculator home to start working on it.</Text>
          <Pressable onPress={() => navigation?.navigate?.('Calculator')} style={styles.primaryBtn}>
            <Text style={styles.primaryBtnText}>Go to Calculator Home</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <TopBar navigation={navigation} projectName={project?.name} clientName={project?.client_name} />

      <View style={styles.tabsBar}>
        <View style={styles.tabsInner}>
          <ToolTabs active={tool} onSelect={selectTool} />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.body}>
        {projectLoading ? (
          <View style={styles.centerPage}>
            <ActivityIndicator color={SITE_COLORS.brown} />
            <Text style={[SITE_TYPE.small, styles.centerBody]}>Loading project…</Text>
          </View>
        ) : projectError ? (
          <View style={styles.centerPage}>
            <Text style={[SITE_TYPE.small, styles.errorText]}>{projectError}</Text>
            <Pressable onPress={loadProject} style={styles.primaryBtn}>
              <Text style={styles.primaryBtnText}>Retry</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.inner}>
            <Text style={styles.toolTitle}>{labelFor(tool)}</Text>

            {tool === 'rooms' && (
              <View style={styles.columns}>
                <View style={styles.leftCol}>
                  <View style={styles.card}>
                    <RoomsEditor key={`rooms-${id}`} initialRooms={project?.rooms} onSave={handleRoomsSave} saving={saving} />
                    {saveError ? <Text style={[SITE_TYPE.small, styles.errorText]}>{saveError}</Text> : null}
                  </View>
                </View>
                <View style={styles.rightCol}>
                  <ResultsPanel toolKey="rooms" title="Area Summary" results={activeResults} />
                </View>
              </View>
            )}

            {tool === 'kitchen' && (
              <ToolFormColumns
                formKey={`kitchen-${id}`}
                fields={KITCHEN_FIELDS}
                initialInputs={currentToolData?.inputs}
                onSave={handleGenericSave}
                saving={saving}
                saveError={saveError}
                results={activeResults}
                toolKey="kitchen"
                resultTitle="Kitchen Estimate"
              />
            )}

            {tool === 'paint' && (
              <ToolFormColumns
                formKey={`paint-${id}`}
                fields={PAINT_FIELDS}
                initialInputs={paintInitialInputs}
                onSave={handleGenericSave}
                saving={saving}
                saveError={saveError}
                results={activeResults}
                toolKey="paint"
                resultTitle="Paint & Wallpaper Estimate"
              />
            )}

            {GENERIC_TOOL_KEYS.includes(tool) && tool !== 'kitchen' && tool !== 'paint' && (
              <ToolFormColumns
                formKey={`${tool}-${id}`}
                fields={GENERIC_FIELDS[tool] || []}
                initialInputs={currentToolData?.inputs}
                onSave={handleGenericSave}
                saving={saving}
                saveError={saveError}
                results={activeResults}
                toolKey={tool}
                resultTitle={`${labelFor(tool)} Estimate`}
              />
            )}

            {tool === 'boq' && (
              <View style={styles.columns}>
                <View style={styles.leftCol}>
                  <View style={styles.card}>
                    <View style={styles.cardHeadRow}>
                      <Text style={styles.cardHeadTitle}>Bill of Quantities</Text>
                      <Pressable onPress={loadBoq} style={styles.refreshBtn}>
                        <Text style={styles.refreshBtnText}>Refresh</Text>
                      </Pressable>
                    </View>
                    {boqLoading ? (
                      <View style={styles.centerState}>
                        <ActivityIndicator color={SITE_COLORS.brown} />
                      </View>
                    ) : boqError ? (
                      <Text style={[SITE_TYPE.small, styles.errorText]}>{boqError}</Text>
                    ) : !boq?.lines?.length ? (
                      <Text style={[SITE_TYPE.small, styles.centerText]}>No BOQ lines yet — fill in the tool-specific estimators first (kitchen, wardrobe, flooring, etc).</Text>
                    ) : (
                      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                        <View style={styles.boqTable}>
                          <View style={[styles.boqRow, styles.boqHeaderRow]}>
                            {['Room', 'Item', 'Spec', 'Unit', 'Qty', 'Rate', 'Amount'].map((h) => (
                              <Text key={h} style={[SITE_TYPE.caption, styles.boqHeaderCell]}>{h}</Text>
                            ))}
                          </View>
                          {boq.lines.map((line, i) => (
                            <View key={i} style={styles.boqRow}>
                              <Text style={[SITE_TYPE.small, styles.boqCell]}>{line.room || '—'}</Text>
                              <Text style={[SITE_TYPE.small, styles.boqCell]}>{line.item || '—'}</Text>
                              <Text style={[SITE_TYPE.small, styles.boqCell]}>{line.spec || '—'}</Text>
                              <Text style={[SITE_TYPE.small, styles.boqCell]}>{line.unit || '—'}</Text>
                              <Text style={[SITE_TYPE.small, styles.boqCellNum]}>{line.qty ?? '—'}</Text>
                              <Text style={[SITE_TYPE.small, styles.boqCellNum]}>{line.rate != null ? formatINR(line.rate) : '—'}</Text>
                              <Text style={[SITE_TYPE.small, styles.boqCellNum]}>{line.amount != null ? formatINR(line.amount) : '—'}</Text>
                            </View>
                          ))}
                        </View>
                      </ScrollView>
                    )}
                  </View>
                </View>
                <View style={styles.rightCol}>
                  <ResultsPanel toolKey="boq" title="BOQ Totals" results={boq?.totals} loading={boqLoading} error={boqError} />
                </View>
              </View>
            )}

            {tool === 'quotation' && (
              <View style={styles.columns}>
                <View style={styles.leftCol}>
                  <View style={styles.card}>
                    <Text style={styles.cardHeadTitle}>Create a Quotation</Text>
                    <View style={styles.grid}>
                      <Field label="Firm branding" placeholder="Optional firm name / tagline" value={quoteForm.firmBranding} onChangeText={(v) => setQuoteForm((f) => ({ ...f, firmBranding: v }))} />
                      <Field label="Discount" unit="%" type="number" value={quoteForm.discountPct} onChangeText={(v) => setQuoteForm((f) => ({ ...f, discountPct: v }))} />
                      <Field label="GST" unit="%" type="number" value={quoteForm.gstPct} onChangeText={(v) => setQuoteForm((f) => ({ ...f, gstPct: v }))} />
                      <Field label="Extra items total" unit="₹" type="number" value={quoteForm.extraItemsTotal} onChangeText={(v) => setQuoteForm((f) => ({ ...f, extraItemsTotal: v }))} />
                    </View>
                    <Text style={styles.subLabel}>Payment stage split (fraction of total, e.g. 0.1 = 10%)</Text>
                    <View style={styles.grid}>
                      <Field label="Stage 1" type="number" value={quoteForm.stage1} onChangeText={(v) => setQuoteForm((f) => ({ ...f, stage1: v }))} />
                      <Field label="Stage 2" type="number" value={quoteForm.stage2} onChangeText={(v) => setQuoteForm((f) => ({ ...f, stage2: v }))} />
                      <Field label="Stage 3" type="number" value={quoteForm.stage3} onChangeText={(v) => setQuoteForm((f) => ({ ...f, stage3: v }))} />
                      <Field label="Stage 4" type="number" value={quoteForm.stage4} onChangeText={(v) => setQuoteForm((f) => ({ ...f, stage4: v }))} />
                    </View>
                    {quoteError ? <Text style={[SITE_TYPE.small, styles.errorText]}>{quoteError}</Text> : null}
                    <Pressable onPress={handleCreateQuotation} disabled={quoteSaving} style={({ pressed }) => [styles.saveBtn, pressed && styles.saveBtnPressed, quoteSaving && styles.disabled]}>
                      {quoteSaving ? <ActivityIndicator color={SITE_COLORS.white} size="small" /> : <Text style={styles.saveBtnText}>Create Quotation</Text>}
                    </Pressable>

                    {!!project?.quotations?.length && (
                      <View style={styles.quoteHistory}>
                        <Text style={styles.cardHeadTitle}>Previous quotations</Text>
                        {project.quotations.map((q, i) => (
                          <View key={q.id || i} style={styles.quoteHistoryRow}>
                            <Text style={[SITE_TYPE.small, styles.quoteHistoryText]}>{q.quote_no || q.id}</Text>
                            <Text style={[SITE_TYPE.small, styles.quoteHistoryText]}>{q.total != null ? formatINR(q.total) : '—'}</Text>
                            <Text style={[SITE_TYPE.small, styles.quoteHistoryText]}>{q.status || '—'}</Text>
                          </View>
                        ))}
                      </View>
                    )}
                  </View>
                </View>
                <View style={styles.rightCol}>
                  <ResultsPanel toolKey="quotation" title="Latest Quotation" results={quoteResult} emptyHint="Create a quotation to see its details here." />
                </View>
              </View>
            )}

            {tool === 'dashboard' && (
              <View style={styles.dashboardWrap}>
                <View style={styles.cardHeadRow}>
                  <Text style={styles.cardHeadTitle}>Project Dashboard</Text>
                  <Pressable onPress={loadDashboard} style={styles.refreshBtn}>
                    <Text style={styles.refreshBtnText}>Refresh</Text>
                  </Pressable>
                </View>
                <ResultsPanel
                  toolKey="dashboard"
                  title=""
                  results={dashboard}
                  loading={dashboardLoading}
                  error={dashboardError}
                  sticky={false}
                  maxStats={6}
                  emptyHint="No dashboard data yet — fill in the other tools to populate it."
                />
              </View>
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function ToolFormColumns({ formKey, fields, initialInputs, onSave, saving, saveError, results, toolKey, resultTitle }) {
  return (
    <View style={styles.columns}>
      <View style={styles.leftCol}>
        <View style={styles.card}>
          <GenericForm key={formKey} fields={fields} initialInputs={initialInputs} onSave={onSave} saving={saving} />
          {saveError ? <Text style={[SITE_TYPE.small, styles.errorText]}>{saveError}</Text> : null}
        </View>
      </View>
      <View style={styles.rightCol}>
        <ResultsPanel toolKey={toolKey} title={resultTitle} results={results} />
      </View>
    </View>
  );
}

function TopBar({ navigation, projectName, clientName }) {
  return (
    <View style={styles.topBar}>
      <View style={styles.topBarInner}>
        <Pressable onPress={() => navigation?.navigate?.('Home')} style={styles.brand}>
          <View style={styles.brandMark}><Text style={styles.brandMarkText}>H</Text></View>
          <Text style={styles.brandText}>Home Interiors World</Text>
        </Pressable>
        <View style={styles.topBarMiddle}>
          <Text style={[SITE_TYPE.bodySemibold, styles.projectName]} numberOfLines={1}>{projectName || 'Smart Calculator'}</Text>
          {clientName ? <Text style={[SITE_TYPE.caption, styles.projectClient]} numberOfLines={1}>{clientName}</Text> : null}
        </View>
        <View style={styles.topBarActions}>
          <Pressable onPress={() => navigation?.navigate?.('CalculatorRates')} style={styles.topBarLink}>
            <Text style={styles.topBarLinkText}>My Rates</Text>
          </Pressable>
          <Pressable onPress={() => navigation?.navigate?.('Calculator')} style={styles.topBarLink}>
            <Text style={styles.topBarLinkText}>All Projects</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: SITE_COLORS.ivory, minHeight: '100%' },

  topBar: {
    backgroundColor: SITE_COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: SITE_COLORS.line,
    ...(Platform.OS === 'web' ? { position: 'sticky', top: 0, zIndex: 20 } : {}),
  },
  topBarInner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACE.xl, paddingVertical: SPACE.md, gap: SPACE.lg },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandMark: {
    width: 29, height: 29, borderWidth: 1, borderColor: SITE_COLORS.brown,
    alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '45deg' }],
  },
  brandMarkText: { fontFamily: SITE_TYPE.displaySm.fontFamily, fontSize: 20, color: SITE_COLORS.brown, transform: [{ rotate: '-45deg' }] },
  brandText: { ...SITE_TYPE.bodySemibold, fontSize: 13, color: SITE_COLORS.ink, display: Platform.OS === 'web' ? 'flex' : 'none' },
  topBarMiddle: { flexGrow: 1, alignItems: 'center', minWidth: 0 },
  projectName: { color: SITE_COLORS.ink },
  projectClient: { color: SITE_COLORS.muted },
  topBarActions: { flexDirection: 'row', gap: SPACE.lg },
  topBarLink: { paddingVertical: 4 },
  topBarLinkText: { ...SITE_TYPE.small, color: SITE_COLORS.brown, fontWeight: '700' },

  tabsBar: { backgroundColor: SITE_COLORS.ivory, borderBottomWidth: 1, borderBottomColor: SITE_COLORS.line },
  tabsInner: { maxWidth: MAX_WIDTH, width: '100%', marginHorizontal: 'auto', paddingHorizontal: SPACE.xl },

  body: { flexGrow: 1 },
  inner: { maxWidth: MAX_WIDTH, width: '100%', marginHorizontal: 'auto', paddingHorizontal: SPACE.xl, paddingVertical: SPACE.xl },
  toolTitle: { ...SITE_TYPE.displaySm, color: SITE_COLORS.ink, marginBottom: SPACE.lg },

  columns: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.xl, alignItems: 'flex-start' },
  leftCol: { flexGrow: 1, flexBasis: 480, minWidth: 320 },
  rightCol: { flexGrow: 1, flexBasis: 340, minWidth: 280, maxWidth: 420 },

  card: { backgroundColor: SITE_COLORS.white, borderWidth: 1, borderColor: SITE_COLORS.line, padding: SPACE.xl },
  cardHeadRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACE.lg },
  cardHeadTitle: { ...SITE_TYPE.bodySemibold, fontSize: 15, color: SITE_COLORS.ink },
  refreshBtn: { borderWidth: 1, borderColor: SITE_COLORS.brown, paddingHorizontal: SPACE.md, paddingVertical: SPACE.xs + 2 },
  refreshBtnText: { ...SITE_TYPE.caption, color: SITE_COLORS.brown, fontWeight: '700' },

  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.md },
  subLabel: { color: SITE_COLORS.muted, marginTop: SPACE.sm, marginBottom: SPACE.sm, fontSize: 12 },

  saveBtn: { backgroundColor: SITE_COLORS.ink, paddingVertical: SPACE.md, alignItems: 'center', marginTop: SPACE.lg, minHeight: 46, justifyContent: 'center', transitionDuration: '200ms' },
  saveBtnPressed: { opacity: 0.85 },
  saveBtnText: { ...SITE_TYPE.bodySemibold, color: SITE_COLORS.white, fontSize: 13 },
  disabled: { opacity: 0.6 },

  quoteHistory: { marginTop: SPACE.xl, borderTopWidth: 1, borderTopColor: SITE_COLORS.line, paddingTop: SPACE.lg, gap: SPACE.xs },
  quoteHistoryRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: SPACE.xs },
  quoteHistoryText: { color: SITE_COLORS.ink },

  boqTable: { minWidth: 760 },
  boqRow: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: SITE_COLORS.line, paddingVertical: SPACE.sm },
  boqHeaderRow: { backgroundColor: SITE_COLORS.sand + '40' },
  boqHeaderCell: { width: 108, color: SITE_COLORS.muted, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, paddingHorizontal: SPACE.xs },
  boqCell: { width: 108, color: SITE_COLORS.ink, paddingHorizontal: SPACE.xs },
  boqCellNum: { width: 108, color: SITE_COLORS.ink, paddingHorizontal: SPACE.xs, textAlign: 'right', fontVariant: ['tabular-nums'] },

  dashboardWrap: { width: '100%' },

  centerPage: { alignItems: 'center', paddingVertical: SPACE.huge, gap: SPACE.md },
  centerTitle: { ...SITE_TYPE.displaySm, color: SITE_COLORS.ink },
  centerBody: { color: SITE_COLORS.muted, textAlign: 'center' },
  centerState: { alignItems: 'center', paddingVertical: SPACE.xl },
  centerText: { color: SITE_COLORS.muted },
  errorText: { color: SITE_COLORS.danger, marginTop: SPACE.sm },

  primaryBtn: { backgroundColor: SITE_COLORS.ink, paddingHorizontal: SPACE.xl, paddingVertical: SPACE.md, marginTop: SPACE.sm },
  primaryBtnText: { ...SITE_TYPE.bodySemibold, color: SITE_COLORS.white, fontSize: 13 },
});
