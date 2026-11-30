import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import "../../utils/ensureWebFonts";
import {
  ArrowLeft, ArrowRight, Check, CheckCircle2, Clock3,
  ImagePlus, Lightbulb, Loader2, Map, Palette, RotateCcw,
  Sparkles, Upload, WandSparkles, X, Sofa, BedDouble, CookingPot,
  BriefcaseBusiness, Bath, Utensils, Trees, House, SlidersHorizontal
} from "lucide-react";

/**
 * Home Interiors World — AI Design Studio
 * Single-page wizard UI.
 *
 * Integration contract:
 * - Pass `onGenerate(payload)` — async; uploads + creates the design job.
 * - Pass `sampleRooms` to replace the demo sample-room images.
 * - Pass `startWithSample` to pre-select the first sample room.
 */
const DEFAULT_SAMPLES = [
  {
    id: "sample-living",
    title: "Sunlit living room",
    type: "living",
    image:
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: "sample-bedroom",
    title: "Calm modern bedroom",
    type: "bedroom",
    image:
      "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: "sample-kitchen",
    title: "Warm contemporary kitchen",
    type: "kitchen",
    image:
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=85",
  },
];

const ROOM_TYPES = [
  { id: "living", label: "Living room", icon: Sofa },
  { id: "bedroom", label: "Bedroom", icon: BedDouble },
  { id: "kitchen", label: "Kitchen", icon: CookingPot },
  { id: "office", label: "Home office", icon: BriefcaseBusiness },
  { id: "bathroom", label: "Bathroom", icon: Bath },
  { id: "dining", label: "Dining room", icon: Utensils },
  { id: "outdoor", label: "Outdoor", icon: Trees },
  { id: "other", label: "Other space", icon: House },
];

const STYLES = [
  { id: "modern", name: "Modern", note: "Clean lines, considered details", image: "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=700&q=80" },
  { id: "minimal", name: "Minimal", note: "Quiet, uncluttered simplicity", image: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=700&q=80" },
  { id: "scandinavian", name: "Scandinavian", note: "Natural light and warm woods", image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=700&q=80" },
  { id: "industrial", name: "Industrial", note: "Raw textures and bold contrast", image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=700&q=80" },
  { id: "contemporary", name: "Contemporary", note: "Current, elegant and balanced", image: "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=700&q=80" },
  { id: "luxury", name: "Contemporary luxe", note: "Refined finishes and statement pieces", image: "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=700&q=80" },
  { id: "bohemian", name: "Bohemian", note: "Layered, collected and expressive", image: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=700&q=80" },
  { id: "traditional", name: "Traditional", note: "Timeless forms and rich detail", image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=700&q=80" },
];

const PALETTES = [
  { id: "neutral", name: "Soft neutrals", colors: ["#E9E0D3", "#C8B9A5", "#817568"] },
  { id: "warm", name: "Warm earth", colors: ["#C88F68", "#8A6249", "#E5C9A8"] },
  { id: "cool", name: "Cool calm", colors: ["#AEBFC0", "#657A7C", "#E2E8E4"] },
  { id: "monochrome", name: "Monochrome", colors: ["#252521", "#8C8982", "#E4E1DA"] },
  { id: "green", name: "Natural green", colors: ["#66745E", "#B8B99D", "#E7E0D2"] },
  { id: "bold", name: "Colourful accents", colors: ["#B65E45", "#D3A64E", "#344B48"] },
  { id: "earthy", name: "Earthy", colors: ["#8B6F47", "#C4A882", "#E8DFD0"] },
  { id: "pastel", name: "Pastel", colors: ["#F3D1DC", "#D4E5F7", "#E8F0E0"] },
];

const MATERIALS = [
  { id: "wood", label: "Wood" },
  { id: "stone", label: "Natural stone" },
  { id: "marble", label: "Marble" },
  { id: "fabric", label: "Fabric" },
  { id: "metal", label: "Metal" },
  { id: "glass", label: "Glass" },
  { id: "rattan", label: "Rattan" },
  { id: "concrete", label: "Concrete" },
  { id: "leather", label: "Leather" },
];
const STEPS = ["Your space", "Room type", "Design style", "Preferences", "Review"];

const styles = `
.hiw-studio{--ivory:#f5f1ea;--paper:#fffdfa;--sand:#e7ded1;--taupe:#b69a7a;--brown:#665747;--ink:#252521;--muted:#77736c;--line:rgba(37,37,33,.12);font-family:'DM Sans',system-ui,sans-serif;color:var(--ink);background:var(--ivory);min-height:100vh}
.hiw-studio *{box-sizing:border-box}.hiw-studio button,.hiw-studio input,.hiw-studio textarea{font:inherit}.hiw-studio button{cursor:pointer}.hiw-shell{max-width:1220px;width:calc(100% - 48px);margin:auto}
.hiw-topbar{height:76px;border-bottom:1px solid var(--line);display:flex;align-items:center;background:rgba(245,241,234,.9);backdrop-filter:blur(16px);position:sticky;top:0;z-index:20}
 .hiw-topinner{display:flex;align-items:center;justify-content:space-between;gap:20px}.hiw-brand{display:flex;align-items:center;gap:11px;font-size:12px;letter-spacing:.1em;text-transform:uppercase;font-weight:700;color:var(--ink);text-decoration:none}.hiw-brand:visited,.hiw-brand:hover,.hiw-brand:active{color:var(--ink);text-decoration:none}.hiw-brandmark{width:29px;height:29px;border:1px solid var(--brown);display:grid;place-items:center;color:var(--brown);font:20px 'Playfair Display';transform:rotate(45deg)}.hiw-brandmark span{transform:rotate(-45deg)}
 .hiw-topmeta{font-size:11px;color:var(--muted);display:flex;align-items:center;gap:8px}.hiw-topmeta svg{color:var(--brown)}.hiw-credit-pill{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--taupe);background:#fffdfa;color:var(--ink);padding:7px 10px;font-size:10px;font-weight:700;cursor:pointer;transition:.2s}.hiw-credit-pill:hover{background:var(--ink);border-color:var(--ink);color:#fff;transform:translateY(-1px)}.hiw-credit-dot{width:7px;height:7px;border-radius:50%;background:var(--taupe);display:inline-block}.hiw-credit-pill:hover .hiw-credit-dot{background:#fff}
.hiw-main{padding:52px 0 90px}.hiw-heading{text-align:center;max-width:760px;width:100%;margin:0 auto 35px}.hiw-kicker{font-size:10px;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:var(--brown);display:inline-flex;align-items:center;justify-content:center;gap:9px}.hiw-kicker:before,.hiw-kicker:after{content:"";width:22px;height:1px;background:var(--taupe)}
.hiw-heading h1{font:400 clamp(38px,5vw,58px)/1.08 'Playfair Display',Georgia,'Times New Roman',serif;letter-spacing:-.035em;margin:14px auto;width:100%;text-align:center;text-wrap:balance;min-height:2.16em}.hiw-heading p{color:var(--muted);font-size:14px;line-height:1.8;margin:0 auto;max-width:610px;text-align:center}
.hiw-progress{max-width:760px;margin:0 auto 34px;display:flex;align-items:center}.hiw-progress-step{flex:1;display:flex;align-items:center;gap:9px;position:relative;min-width:0}.hiw-progress-step:not(:last-child):after{content:"";height:1px;background:var(--line);flex:1;margin:0 9px}.hiw-progress-step.done:not(:last-child):after{background:var(--taupe)}.hiw-progress-dot{height:27px;width:27px;flex:0 0 27px;border:1px solid #cfc5b8;border-radius:50%;display:grid;place-items:center;font-size:10px;color:#8d8377;background:var(--ivory);transition:.25s}.hiw-progress-step.active .hiw-progress-dot,.hiw-progress-step.done .hiw-progress-dot{background:var(--ink);color:white;border-color:var(--ink)}.hiw-progress-label{font-size:10px;color:#898278;white-space:nowrap}.hiw-progress-step.active .hiw-progress-label{color:var(--ink);font-weight:700}
.hiw-panel{background:var(--paper);border:1px solid rgba(37,37,33,.07);box-shadow:0 18px 60px rgba(48,39,27,.055);max-width:1020px;margin:auto;padding:clamp(22px,4vw,44px);min-height:500px}.hiw-stephead{display:flex;justify-content:space-between;align-items:flex-start;gap:20px;margin-bottom:27px}.hiw-stephead h2{font:400 32px 'Playfair Display',serif;margin:5px 0 7px;letter-spacing:-.025em}.hiw-stephead p{font-size:12px;color:var(--muted);margin:0;line-height:1.7}.hiw-stepnum{font:13px 'Playfair Display';color:var(--taupe);letter-spacing:.12em}
.hiw-uploadgrid{display:grid;grid-template-columns:1.1fr .9fr;gap:18px}.hiw-drop{border:1px dashed #b9aa98;background:#f8f5ef;min-height:320px;display:flex;align-items:center;justify-content:center;text-align:center;padding:28px;position:relative;transition:.25s;overflow:hidden}.hiw-drop.drag{background:#eee6da;border-color:var(--brown)}.hiw-drop.hasimage{padding:0;border-style:solid}.hiw-drop img{width:100%;height:100%;min-height:320px;object-fit:cover;position:absolute;inset:0}.hiw-dropcontent{position:relative;z-index:1}.hiw-uploadicon{width:56px;height:56px;border-radius:50%;background:#ebe3d8;color:var(--brown);display:grid;place-items:center;margin:0 auto 17px}.hiw-drop h3{font:25px 'Playfair Display';margin:0 0 7px}.hiw-drop p{font-size:11px;color:var(--muted);margin:0 0 17px}.hiw-filebtn{display:inline-flex;align-items:center;gap:8px;background:var(--ink);color:white;padding:12px 17px;border:0;font-size:11px;font-weight:700}.hiw-filehint{display:block;font-size:10px;color:#999186;margin-top:12px}.hiw-uploadbadge{position:absolute;left:12px;top:12px;z-index:2;display:flex;align-items:center;gap:6px;background:rgba(37,37,33,.8);color:#fff;font-size:10px;padding:6px 10px}.hiw-previewtools{position:absolute;right:12px;top:12px;display:flex;gap:7px;z-index:2}.hiw-iconbtn{width:34px;height:34px;border:0;background:rgba(255,253,250,.93);display:grid;place-items:center;color:var(--ink);box-shadow:0 3px 12px #0001}
.hiw-samples{display:flex;flex-direction:column;gap:12px}.hiw-samples-title{font-size:11px;font-weight:700;letter-spacing:.09em;text-transform:uppercase;margin-bottom:1px}.hiw-sample{border:1px solid var(--line);background:white;display:flex;align-items:center;gap:12px;padding:8px;text-align:left;transition:.2s;min-height:91px}.hiw-sample:hover,.hiw-sample.selected{border-color:var(--brown);background:#faf7f1}.hiw-sample img{width:95px;height:72px;object-fit:cover}.hiw-sample strong{font-size:11px;display:block;margin-bottom:4px}.hiw-sample small{font-size:10px;color:var(--muted)}.hiw-samplecheck{margin-left:auto;margin-right:8px;color:var(--brown)}
.hiw-note{display:flex;align-items:flex-start;gap:10px;background:#f4f0e9;padding:13px 15px;margin-top:18px;color:#71695e;font-size:10px;line-height:1.6}.hiw-note svg{flex:0 0 auto;color:var(--brown)}
.hiw-choicegrid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}.hiw-choice{border:1px solid var(--line);background:#fff;text-align:left;padding:0;overflow:hidden;transition:.22s;position:relative}.hiw-choice:hover{transform:translateY(-3px);box-shadow:0 12px 25px #30291d12}.hiw-choice.selected{border:1.5px solid var(--brown);box-shadow:inset 0 0 0 1px var(--brown)}.hiw-choiceicon{height:112px;display:grid;place-items:center;background:#f2eee7;color:#80715f}.hiw-choicebody{padding:13px}.hiw-choicebody strong{font-size:12px;display:block}.hiw-choicebody small{font-size:10px;color:var(--muted)}.hiw-check{position:absolute;right:9px;top:9px;width:22px;height:22px;border-radius:50%;display:grid;place-items:center;background:var(--paper);color:transparent;border:1px solid var(--line)}.hiw-choice.selected .hiw-check{background:var(--ink);color:white;border-color:var(--ink)}
.hiw-stylegrid{display:grid;grid-template-columns:repeat(4,1fr);gap:13px}.hiw-stylecard{border:1px solid var(--line);padding:0;background:white;text-align:left;overflow:hidden;position:relative;transition:.22s}.hiw-stylecard:hover{transform:translateY(-3px)}.hiw-stylecard.selected{border:2px solid var(--brown)}.hiw-stylecard img{width:100%;height:145px;object-fit:cover;display:block}.hiw-styleinfo{padding:12px}.hiw-styleinfo strong{font:18px 'Playfair Display';display:block}.hiw-styleinfo small{font-size:9px;color:var(--muted)}.hiw-stylecard .hiw-check{top:9px;right:9px}
.hiw-formgrid{display:grid;grid-template-columns:1fr 1fr;gap:25px 30px}.hiw-field label,.hiw-fieldtitle{font-size:11px;font-weight:700;display:block;margin-bottom:11px}.hiw-field small{font-weight:400;color:var(--muted)}.hiw-palettegrid{display:grid;grid-template-columns:repeat(3,1fr);gap:9px}.hiw-palette{border:1px solid var(--line);padding:10px;background:white;text-align:left}.hiw-palette.selected{border-color:var(--brown);box-shadow:inset 0 0 0 1px var(--brown)}.hiw-swatches{display:flex;gap:4px;margin-bottom:8px}.hiw-swatches i{height:23px;flex:1}.hiw-palette span{font-size:9px;font-weight:600}.hiw-materials{display:flex;flex-wrap:wrap;gap:7px}.hiw-chip{padding:9px 12px;border:1px solid var(--line);background:white;color:#5f5a52;font-size:10px;transition:.2s}.hiw-chip.selected{background:var(--ink);border-color:var(--ink);color:white}.hiw-select{width:100%;border:1px solid var(--line);background:white;padding:12px 13px;font-size:11px;color:var(--ink);outline:none}.hiw-input{width:100%;border:1px solid var(--line);background:white;padding:12px 13px;font-size:11px;outline:none}.hiw-input:focus,.hiw-select:focus,.hiw-textarea:focus{border-color:var(--brown)}.hiw-textarea{width:100%;min-height:88px;resize:vertical;border:1px solid var(--line);background:white;padding:12px 13px;font-size:11px;outline:none}.hiw-full{grid-column:1/-1}.hiw-colorrow{display:flex;gap:10px;align-items:center}.hiw-colorrow input[type=color]{width:39px;height:39px;border:1px solid var(--line);background:white;padding:3px}.hiw-floor{border:1px dashed #b9aa98;background:#f8f5ef;padding:15px;display:flex;align-items:center;gap:13px}.hiw-floor strong{display:block;font-size:11px}.hiw-floor small{font-size:10px;color:var(--muted)}.hiw-floor button{margin-left:auto;border:1px solid var(--line);background:white;padding:9px 12px;font-size:10px}.hiw-reviewgrid{display:grid;grid-template-columns:260px 1fr;gap:25px}.hiw-reviewphoto{width:100%;height:260px;object-fit:cover;background:#eee}.hiw-summary{display:grid;grid-template-columns:1fr 1fr;gap:11px}.hiw-summaryitem{padding:14px;background:#f7f3ed}.hiw-summaryitem small{font-size:9px;text-transform:uppercase;letter-spacing:.1em;color:var(--muted);display:block;margin-bottom:6px}.hiw-summaryitem strong{font-size:12px;font-weight:600}.hiw-summaryitem.wide{grid-column:1/-1}.hiw-reviewfooter{margin-top:17px;padding:13px 15px;background:#f4f0e9;font-size:10px;color:#6e675e;display:flex;gap:9px;align-items:center}
.hiw-actions{display:flex;align-items:center;justify-content:space-between;margin-top:28px;padding-top:22px;border-top:1px solid var(--line);gap:15px}.hiw-btn{display:inline-flex;align-items:center;justify-content:center;gap:9px;padding:13px 19px;border:1px solid var(--ink);font-size:11px;font-weight:700;transition:.22s}.hiw-btn.primary{background:var(--ink);color:white}.hiw-btn.primary:hover{background:var(--brown);border-color:var(--brown);transform:translateY(-2px)}.hiw-btn.secondary{background:transparent;color:var(--ink);border-color:var(--line)}.hiw-btn.secondary:hover{border-color:var(--brown)}.hiw-btn:disabled{opacity:.4;cursor:not-allowed;transform:none}.hiw-error{color:#a34838;font-size:11px;margin-top:12px}.hiw-hidden{display:none!important}.hiw-footnote{text-align:center;color:#999186;font-size:10px;margin-top:22px}
@keyframes hiw-spin{to{transform:rotate(360deg)}}.hiw-spin{animation:hiw-spin .8s linear infinite}
@media(max-width:850px){.hiw-choicegrid,.hiw-stylegrid{grid-template-columns:repeat(2,1fr)}.hiw-uploadgrid{grid-template-columns:1fr}.hiw-samples{display:grid;grid-template-columns:repeat(3,1fr)}.hiw-samples-title{grid-column:1/-1}.hiw-sample{display:block}.hiw-sample img{width:100%;height:90px}.hiw-samplecheck{display:none}.hiw-reviewgrid{grid-template-columns:200px 1fr}}
@media(max-width:600px){.hiw-shell{width:calc(100% - 28px)}.hiw-topbar{height:64px}.hiw-topmeta{font-size:9px}.hiw-main{padding:35px 0 60px}.hiw-heading{margin-bottom:25px}.hiw-heading h1{font-size:39px}.hiw-heading p{font-size:12px}.hiw-progress{overflow-x:auto;padding-bottom:5px}.hiw-progress-step{flex:0 0 auto}.hiw-progress-step:not(:last-child):after{width:20px;flex:none}.hiw-progress-label{display:none}.hiw-panel{padding:19px;min-height:0}.hiw-stephead h2{font-size:27px}.hiw-samples{grid-template-columns:1fr}.hiw-sample{display:flex}.hiw-sample img{width:85px;height:65px}.hiw-choicegrid{grid-template-columns:repeat(2,1fr)}.hiw-choiceicon{height:90px}.hiw-stylegrid{grid-template-columns:repeat(2,1fr);gap:9px}.hiw-stylecard img{height:112px}.hiw-formgrid{grid-template-columns:1fr;gap:20px}.hiw-full{grid-column:auto}.hiw-reviewgrid{grid-template-columns:1fr}.hiw-reviewphoto{height:210px}.hiw-summary{grid-template-columns:1fr 1fr}.hiw-actions{margin-top:20px}.hiw-btn{padding:12px 13px;font-size:10px}.hiw-footnote{line-height:1.6}}
`;

export default function AIDesignStudioFlow({
  onSubmitRequest,
  uploadRoomImage,
  uploadSampleRoom,
  sampleRooms = DEFAULT_SAMPLES,
  startWithSample = false,
  initialDraft = null,
  onHomePress,
  creditBalance = null,
  onCreditsPress,
}) {
  const initialSample = startWithSample ? sampleRooms[0] : null;
  const draftPrefs = initialDraft?.preferences || null;
  const [step, setStep] = useState(initialDraft ? 4 : 0);
  const [roomFile, setRoomFile] = useState(null);
  const [roomPreview, setRoomPreview] = useState(initialDraft?.previewUrl || initialSample?.image || "");
  const [roomPhotoAssetId, setRoomPhotoAssetId] = useState(initialDraft?.assetId || null);
  const [roomMapAssetId, setRoomMapAssetId] = useState(initialDraft?.roomMapAssetId || null);
  const [uploadingRoom, setUploadingRoom] = useState(false);
  const [uploadingFloor, setUploadingFloor] = useState(false);
  const [sampleId, setSampleId] = useState(initialSample?.id || "");
  const [roomType, setRoomType] = useState(initialDraft?.roomType || initialSample?.type || "living");
  const [roomTypeOther, setRoomTypeOther] = useState(initialDraft?.roomTypeOther || "");
  const [styleId, setStyleId] = useState(initialDraft?.styleId || "modern");
  const [palettes, setPalettes] = useState(draftPrefs?.colourPalettes || ["neutral"]);
  const [customColorHex, setCustomColorHex] = useState(draftPrefs?.customColorHex || "#C8A27A");
  const [materials, setMaterials] = useState(draftPrefs?.materials || ["wood", "fabric"]);
  const [mood, setMood] = useState(draftPrefs?.mood || "calm");
  const [budget, setBudget] = useState(draftPrefs?.budget || "mid");
  const [layout, setLayout] = useState(draftPrefs?.layout || "keep");
  const [notes, setNotes] = useState(draftPrefs?.notes || "");
  const [floorFile, setFloorFile] = useState(null);
  const [floorPreview, setFloorPreview] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [fontsReady, setFontsReady] = useState(false);
  const roomInput = useRef(null);
  const floorInput = useRef(null);

  useEffect(() => {
    let cancelled = false;
    const markReady = () => { if (!cancelled) setFontsReady(true); };
    if (typeof document !== "undefined" && document.fonts?.ready) {
      Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 900)),
      ]).then(markReady);
    } else {
      markReady();
    }
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!initialDraft && initialSample && !roomPhotoAssetId) {
      setUploadingRoom(true);
      uploadSampleRoom?.(initialSample)
        .then((uploaded) => setRoomPhotoAssetId(uploaded.assetId))
        .catch(() => setError("Could not prepare this sample room. Please try again."))
        .finally(() => setUploadingRoom(false));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectedSample = sampleRooms.find((s) => s.id === sampleId);
  const selectedRoomName = ROOM_TYPES.find((r) => r.id === roomType)?.label || "Room";
  const selectedStyle = STYLES.find((s) => s.id === styleId)?.name || styleId;
  const valid = Boolean(roomPreview) && Boolean(roomPhotoAssetId) && !uploadingRoom && !uploadingFloor && Boolean(roomType) && (roomType !== "other" || roomTypeOther.trim()) && Boolean(styleId) && palettes.length > 0 && materials.length > 0;

  const payload = useMemo(() => ({
    roomPhotoAssetId,
    roomMapAssetId,
    roomPreviewUrl: roomPreview,
    roomType,
    roomTypeOther: roomType === "other" ? roomTypeOther.trim() : null,
    styleId,
    preferences: {
      colourPalettes: palettes,
      customColorHex,
      materials,
      mood,
      budget,
      layout,
      notes: notes.trim(),
    },
    options: { conceptCount: 4 },
  }), [roomPhotoAssetId, roomMapAssetId, roomPreview, roomType, roomTypeOther, styleId, palettes, customColorHex, materials, mood, budget, layout, notes]);

  const setImage = (file, kind) => {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Please choose a JPG, PNG or WEBP image.");
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setError("Please choose an image smaller than 15 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (kind === "room") {
        setRoomFile(file); setRoomPreview(String(reader.result)); setSampleId("");
      } else {
        setFloorFile(file); setFloorPreview(String(reader.result));
      }
      setError("");
    };
    reader.readAsDataURL(file);

    // Upload immediately so the brief is JSON-serializable and can survive
    // the login detour (user.md §5) — no File/Blob ever sits in the draft.
    if (kind === "room") {
      setRoomPhotoAssetId(null);
      setUploadingRoom(true);
      uploadRoomImage?.(file, "room_photo")
        .then((uploaded) => setRoomPhotoAssetId(uploaded.assetId))
        .catch(() => setError("Could not upload this photo. Please try again."))
        .finally(() => setUploadingRoom(false));
    } else {
      setRoomMapAssetId(null);
      setUploadingFloor(true);
      uploadRoomImage?.(file, "room_map")
        .then((uploaded) => setRoomMapAssetId(uploaded.assetId))
        .catch(() => setError("Could not upload the floor plan. Please try again."))
        .finally(() => setUploadingFloor(false));
    }
  };

  const chooseSample = (sample) => {
    setSampleId(sample.id);
    setRoomFile(null);
    setRoomPreview(sample.image);
    if (sample.type) setRoomType(sample.type);
    setError("");

    setRoomPhotoAssetId(null);
    setUploadingRoom(true);
    uploadSampleRoom?.(sample)
      .then((uploaded) => setRoomPhotoAssetId(uploaded.assetId))
      .catch(() => setError("Could not prepare this sample room. Please try again."))
      .finally(() => setUploadingRoom(false));
  };

  const toggle = (value, values, setter) =>
    setter(values.includes(value) ? values.filter((v) => v !== value) : [...values, value]);

  const next = () => {
    setError("");
    if (step === 0 && !roomPreview) return setError("Upload a room photo or choose a sample room to continue.");
    if (step === 1 && roomType === "other" && !roomTypeOther.trim()) return setError("Please describe your room type.");
    if (step === 3 && (!palettes.length || !materials.length)) return setError("Choose at least one colour palette and one material.");
    setStep((s) => Math.min(s + 1, 4));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const back = () => { setError(""); setStep((s) => Math.max(s - 1, 0)); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const submit = async () => {
    if (submitting) return;
    if (!valid) {
      setError(uploadingRoom || uploadingFloor ? "Please wait for your image to finish uploading." : "Please complete the required choices before continuing.");
      return;
    }
    if (typeof onSubmitRequest !== "function") {
      setError("UI is ready. Connect onSubmitRequest(payload) to your design-job API to start generation.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      await onSubmitRequest(payload);
    } catch (e) {
      const apiErrors = e?.response?.data?.errors;
      const message = Array.isArray(apiErrors) && apiErrors.length
        ? apiErrors.map((er) => (typeof er === "string" ? er : er.message || JSON.stringify(er))).join(" ")
        : e?.response?.data?.error?.message ||
          e?.response?.data?.message ||
          e?.message ||
          "Something went wrong creating your design job. Please try again.";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const transition = { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -8 }, transition: { duration: 0.28, ease: "easeOut" } };

  return (
    <div className={`hiw-studio${fontsReady ? " hiw-fonts-ready" : ""}`} style={{ opacity: fontsReady ? 1 : 0, transition: "opacity .18s ease" }}>
      <style>{styles}</style>
      <header className="hiw-topbar">
        <div className="hiw-shell hiw-topinner">
          <a
            className="hiw-brand"
            href="/"
            aria-label="Home Interiors World home"
            onClick={(e) => {
              if (typeof onHomePress === "function") {
                e.preventDefault();
                onHomePress();
              }
            }}
          >
            <span className="hiw-brandmark"><span>H</span></span> Home Interiors World
          </a>
          <div className="hiw-topmeta">
            <Sparkles size={14}/> AI DESIGN STUDIO <span>·</span> <span>4 concepts per project</span>
            {creditBalance !== null && (
              <button className="hiw-credit-pill" onClick={onCreditsPress} type="button" title="Manage credits">
                <span className="hiw-credit-dot" /> {creditBalance} credits
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="hiw-main">
        <div className="hiw-shell">
          <div className="hiw-heading">
            <div className="hiw-kicker">Your room, reimagined</div>
            <h1>Let’s create a space<br/>that feels like you.</h1>
            <p>Tell us a little about your room and the atmosphere you love. We’ll use your choices to shape four distinct design directions.</p>
          </div>

          <div className="hiw-progress" aria-label={`Step ${step + 1} of 5`}>
            {STEPS.map((label, i) => (
              <div key={label} className={`hiw-progress-step ${i === step ? "active" : ""} ${i < step ? "done" : ""}`}>
                <div className="hiw-progress-dot">{i < step ? <Check size={13}/> : i + 1}</div>
                <span className="hiw-progress-label">{label}</span>
              </div>
            ))}
          </div>

          <section className="hiw-panel">
            <AnimatePresence mode="wait">
              {step === 0 && (
                <motion.div key="upload" {...transition}>
                  <div className="hiw-stephead"><div><div className="hiw-stepnum">STEP 01 / 05</div><h2>First, show us your space.</h2><p>Upload a clear photo of the room you want to transform, or explore with one of our sample spaces.</p></div><ImagePlus color="#9a846b" size={25}/></div>
                  <div className="hiw-uploadgrid">
                    <div className={`hiw-drop ${roomPreview ? "hasimage" : ""}`} onDragOver={(e) => {e.preventDefault();e.currentTarget.classList.add("drag");}} onDragLeave={(e) => e.currentTarget.classList.remove("drag")} onDrop={(e) => {e.preventDefault();e.currentTarget.classList.remove("drag");setImage(e.dataTransfer.files?.[0],"room");}}>
                      {roomPreview ? <><img src={roomPreview} alt="Selected room preview"/>{uploadingRoom && <div className="hiw-uploadbadge"><Loader2 size={13} className="hiw-spin"/> Uploading…</div>}<div className="hiw-previewtools"><button className="hiw-iconbtn" onClick={() => roomInput.current?.click()} aria-label="Change room photo"><RotateCcw size={15}/></button><button className="hiw-iconbtn" onClick={() => {setRoomFile(null);setRoomPreview("");setSampleId("");setRoomPhotoAssetId(null);}} aria-label="Remove room photo"><X size={15}/></button></div></> :
                        <div className="hiw-dropcontent"><div className="hiw-uploadicon"><Upload size={23}/></div><h3>Upload your room photo</h3><p>Drag and drop an image here, or browse your device.</p><button className="hiw-filebtn" onClick={() => roomInput.current?.click()}><ImagePlus size={15}/> Choose an image</button><span className="hiw-filehint">JPG, PNG or WEBP · Up to 15 MB</span></div>}
                    </div>
                    <div className="hiw-samples"><div className="hiw-samples-title">Or start with a sample room</div>
                      {sampleRooms.map((sample) => <button key={sample.id} className={`hiw-sample ${sampleId === sample.id ? "selected" : ""}`} onClick={() => chooseSample(sample)}><img src={sample.image} alt={sample.title}/><span><strong>{sample.title}</strong><small>Explore this space</small></span>{sampleId === sample.id && <CheckCircle2 className="hiw-samplecheck" size={17}/>}</button>)}
                    </div>
                  </div>
                  <div className="hiw-note"><Lightbulb size={16}/> <span>For the best result, use a well-lit photo taken from a corner so we can understand the room layout, windows and fixed features.</span></div>
                  <input ref={roomInput} type="file" accept="image/jpeg,image/png,image/webp" className="hiw-hidden" onChange={(e) => setImage(e.target.files?.[0],"room")}/>
                </motion.div>
              )}

              {step === 1 && (
                <motion.div key="room" {...transition}>
                  <div className="hiw-stephead"><div><div className="hiw-stepnum">STEP 02 / 05</div><h2>Which room are we designing?</h2><p>Choose the space that best describes your photo. This helps us tailor the design concepts.</p></div><House color="#9a846b" size={25}/></div>
                  <div className="hiw-choicegrid">{ROOM_TYPES.map(({id,label,icon:Icon}) => <button key={id} className={`hiw-choice ${roomType===id?"selected":""}`} onClick={()=>setRoomType(id)}><span className="hiw-check"><Check size={13}/></span><div className="hiw-choiceicon"><Icon size={32} strokeWidth={1.25}/></div><div className="hiw-choicebody"><strong>{label}</strong><small>{id==="other"?"A different kind of space":"Select this room"}</small></div></button>)}</div>
                  {roomType==="other" && <div className="hiw-field" style={{marginTop:22}}><label>Tell us what kind of space it is</label><input className="hiw-input" placeholder="e.g. Studio apartment, balcony, foyer..." value={roomTypeOther} onChange={e=>setRoomTypeOther(e.target.value)}/></div>}
                  <div className="hiw-note"><Lightbulb size={16}/><span>We’ll preserve the identity and proportions of your existing room while reimagining its furniture, finishes and decor.</span></div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div key="style" {...transition}>
                  <div className="hiw-stephead"><div><div className="hiw-stepnum">STEP 03 / 05</div><h2>Choose the feeling you love.</h2><p>Select a design direction. You can fine-tune the colours, materials and mood in the next step.</p></div><Palette color="#9a846b" size={25}/></div>
                  <div className="hiw-stylegrid">{STYLES.map(style=><button key={style.id} className={`hiw-stylecard ${styleId===style.id?"selected":""}`} onClick={()=>setStyleId(style.id)}><span className="hiw-check"><Check size={13}/></span><img src={style.image} alt={`${style.name} interior style`}/><div className="hiw-styleinfo"><strong>{style.name}</strong><small>{style.note}</small></div></button>)}</div>
                  <div className="hiw-note"><Sparkles size={16}/><span>Your selected style guides the overall look. Your next choices help personalise the result even further.</span></div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div key="preferences" {...transition}>
                  <div className="hiw-stephead"><div><div className="hiw-stepnum">STEP 04 / 05</div><h2>Make it personal.</h2><p>Choose the colours, textures and mood that feel right. Select as many palettes and materials as you like.</p></div><SlidersHorizontal color="#9a846b" size={25}/></div>
                  <div className="hiw-formgrid">
                    <div className="hiw-field"><div className="hiw-fieldtitle">Colour palette <small> · Select one or more</small></div><div className="hiw-palettegrid">{PALETTES.map(p=><button key={p.id} className={`hiw-palette ${palettes.includes(p.id)?"selected":""}`} onClick={()=>toggle(p.id,palettes,setPalettes)}><div className="hiw-swatches">{p.colors.map((c,i)=><i key={i} style={{background:c}}/>)}</div><span>{p.name}</span></button>)}</div></div>
                    <div className="hiw-field"><div className="hiw-fieldtitle">Materials <small> · Select one or more</small></div><div className="hiw-materials">{MATERIALS.map((m)=><button key={m.id} type="button" className={`hiw-chip ${materials.includes(m.id)?"selected":""}`} onClick={()=>toggle(m.id,materials,setMaterials)}>{m.label}</button>)}</div><div style={{marginTop:22}}><label>Custom accent colour <small> · Optional</small></label><div className="hiw-colorrow"><input type="color" value={customColorHex} onChange={e=>setCustomColorHex(e.target.value)}/><input className="hiw-input" value={customColorHex} onChange={e=>setCustomColorHex(e.target.value)} aria-label="Custom colour hex"/></div></div></div>
                    <div className="hiw-field"><label>Room mood</label><select className="hiw-select" value={mood} onChange={e=>setMood(e.target.value)}><option value="calm">Calm & relaxing</option><option value="cosy">Cosy & welcoming</option><option value="bright">Bright & airy</option><option value="dramatic">Bold & dramatic</option><option value="elegant">Elegant & refined</option><option value="playful">Playful & creative</option><option value="vibrant">Vibrant</option><option value="classy">Classy</option><option value="simple">Simple</option></select></div>
                    <div className="hiw-field"><label>Approximate budget</label><select className="hiw-select" value={budget} onChange={e=>setBudget(e.target.value)}><option value="budget">Budget-friendly</option><option value="mid">Mid-range</option><option value="premium">Premium</option><option value="luxury">Luxury</option></select></div>
                    <div className="hiw-field"><label>Room layout</label><select className="hiw-select" value={layout} onChange={e=>setLayout(e.target.value)}><option value="keep">Keep existing layout</option><option value="suggest">Suggest layout improvements</option><option value="reimagine">Reimagine the layout</option><option value="ai">Let AI decide</option></select></div>
                    <div className="hiw-field"><label>Anything else we should know? <small> · Optional</small></label><textarea className="hiw-textarea" value={notes} onChange={e=>setNotes(e.target.value)} placeholder="e.g. Keep the existing sofa, add more storage, child-friendly materials..."/></div>
                    <div className="hiw-field hiw-full"><div className="hiw-fieldtitle">Floor plan <small> · Optional</small></div><div className="hiw-floor"><Map size={23} color="#8c7963"/><div><strong>{floorFile?floorFile.name:"Have a floor plan? Add it here."}</strong><small>{floorFile?`${(floorFile.size/1024/1024).toFixed(2)} MB`:"Upload a JPG, PNG or WEBP floor-plan image."}</small></div><button onClick={()=>floorInput.current?.click()}>{floorFile?"Change file":"Add floor plan"}</button>{floorFile&&<button onClick={()=>{setFloorFile(null);setFloorPreview("");}}>Remove</button>}</div><input ref={floorInput} type="file" accept="image/jpeg,image/png,image/webp" className="hiw-hidden" onChange={e=>setImage(e.target.files?.[0],"floor")}/>{floorPreview&&<img src={floorPreview} alt="Floor plan preview" style={{marginTop:10,maxWidth:180,maxHeight:120,objectFit:"contain"}}/>}</div>
                  </div>
                </motion.div>
              )}

              {step === 4 && (
                <motion.div key="review" {...transition}>
                  <div className="hiw-stephead"><div><div className="hiw-stepnum">STEP 05 / 05</div><h2>Everything looks considered.</h2><p>Take a final look at your choices. Your studio brief is ready to be sent for design generation.</p></div><CheckCircle2 color="#8b9a7c" size={26}/></div>
                  <div className="hiw-reviewgrid">
                    <div><img className="hiw-reviewphoto" src={roomPreview} alt="Your selected room"/><button className="hiw-btn secondary" style={{width:"100%",marginTop:9}} onClick={()=>setStep(0)}><RotateCcw size={13}/> Change room photo</button></div>
                    <div className="hiw-summary">
                      <div className="hiw-summaryitem"><small>Room type</small><strong>{roomType==="other"?roomTypeOther:selectedRoomName}</strong></div>
                      <div className="hiw-summaryitem"><small>Design style</small><strong>{selectedStyle}</strong></div>
                      <div className="hiw-summaryitem"><small>Colour palettes</small><strong>{palettes.map(p=>PALETTES.find(x=>x.id===p)?.name).filter(Boolean).join(", ")||"Not selected"}</strong></div>
                      <div className="hiw-summaryitem"><small>Materials</small><strong>{materials.map((id)=>MATERIALS.find((m)=>m.id===id)?.label||id).join(", ")||"Not selected"}</strong></div>
                      <div className="hiw-summaryitem"><small>Mood</small><strong>{mood}</strong></div>
                      <div className="hiw-summaryitem"><small>Budget</small><strong>{budget}</strong></div>
                      <div className="hiw-summaryitem"><small>Layout</small><strong>{layout}</strong></div>
                      <div className="hiw-summaryitem"><small>Concepts</small><strong>4 design concepts</strong></div>
                      <div className="hiw-summaryitem wide"><small>Additional notes</small><strong>{notes||"No additional notes"}</strong></div>
                      <div className="hiw-summaryitem wide"><small>Floor plan</small><strong>{floorFile?floorFile.name:"Not provided (optional)"}</strong></div>
                    </div>
                  </div>
                  <div className="hiw-reviewfooter"><CheckCircle2 size={16}/> Your original room photo and fixed architectural features will be used as the reference for your concepts.</div>
                </motion.div>
              )}
            </AnimatePresence>

            {error && <div className="hiw-error" role="alert">{error}</div>}
            <div className="hiw-actions">
              <button type="button" className="hiw-btn secondary" onClick={back} disabled={step===0 || submitting}><ArrowLeft size={14}/> Back</button>
              {step < 4 ? (
                <button type="button" className="hiw-btn primary" onClick={next}>Continue <ArrowRight size={14}/></button>
              ) : (
                <button type="button" className="hiw-btn primary" onClick={submit} disabled={submitting || uploadingRoom || uploadingFloor}>
                  {submitting ? <><Loader2 size={15} className="hiw-spin"/> Starting…</> : uploadingRoom || uploadingFloor ? <><Loader2 size={15} className="hiw-spin"/> Uploading…</> : <><WandSparkles size={15}/> Generate my 4 concepts</>}
                </button>
              )}
            </div>
          </section>
          <div className="hiw-footnote"><Clock3 size={12} style={{verticalAlign:"-2px",marginRight:5}}/> Your design brief is private to your session. You can review every choice before generation.</div>
        </div>
      </main>
    </div>
  );
}
