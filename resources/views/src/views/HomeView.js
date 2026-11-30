import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Header from '../components/Header';
import Footer from '../components/Footer';
import ScrollReveal from '../components/ScrollReveal';
import { TYPE, SPACE, SHADOW, MAX_WIDTH } from '../theme/theme';
import { SAMPLE_DESIGNS } from '../constants/sampleDesigns';

const WEB_EASE = Platform.OS === 'web' ? { transitionProperty: 'transform, background-color, border-color, color, opacity, box-shadow', transitionDuration: '0.3s', transitionTimingFunction: 'ease' } : {};
const WEB_IMG_EASE = Platform.OS === 'web' ? { transition: 'transform 0.8s cubic-bezier(0.2, 0.7, 0.2, 1)' } : {};

const IMAGES = {
  hero: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=2200&q=90',
  concept: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1100&q=85',
  living: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1100&q=85',
  kitchen: 'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=1100&q=85',
  bedroom: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1100&q=85',
  dining: 'https://images.unsplash.com/photo-1617104551722-3b2d51366400?auto=format&fit=crop&w=1100&q=85',
  professional: 'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1100&q=85',
  final: 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=2000&q=90',
};

const STEPS = [
  ['01', 'Upload a photo', 'Snap or upload your room — or try a bundled sample.', IMAGES.living],
  ['02', 'Get AI designs', 'Gemini returns 4 distinct concept renders in your style.', IMAGES.bedroom],
  ['03', 'Shop the look', 'Every design comes with a matched shopping list.', IMAGES.dining],
  ['04', 'Connect with experts', 'Bring in a verified designer or architect when you’re ready.', IMAGES.professional],
];

const FAQS = [
  ['Do I need an account to try it?', 'No — upload a photo or try a sample room as a guest. You can create an account later to save your designs.'],
  ['How many design concepts do I get?', 'Every generation returns four distinct concepts in your chosen style, and you can generate more or tweak any single one in the Playground.'],
  ['Is the Smart Calculator accurate?', 'It uses practical estimation formulas to create a structured BOQ. Final costs can vary with site conditions, material choices and local labour rates.'],
  ['What does Shop the Look do?', 'It gives you a matched shopping list inspired by your selected AI design, helping you identify the furniture, finishes and decor that bring the concept together.'],
];

function Button({ children, onPress, dark = false, inverse = false, lightFill = false, style }) {
  const [hovered, setHovered] = useState(false);
  return (
    <Pressable
      onPress={onPress}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      style={({ pressed }) => [
        styles.button,
        dark ? styles.buttonDark : inverse ? styles.buttonInverse : lightFill ? styles.buttonLightFill : styles.buttonLight,
        hovered && (dark ? styles.buttonDarkHover : inverse ? styles.buttonInverseHover : lightFill ? styles.buttonLightFillHover : styles.buttonLightHover),
        pressed && styles.buttonPressed,
        style,
      ]}
    >
      <Text style={[
        styles.buttonText,
        dark ? styles.buttonDarkText : inverse ? styles.buttonInverseText : lightFill ? styles.buttonLightFillText : styles.buttonLightText,
        hovered && (inverse ? styles.buttonInverseTextHover : !dark && !lightFill ? styles.buttonLightTextHover : null),
        WEB_EASE,
      ]}>{children}</Text>
      {dark && <Text style={[styles.buttonArrow, WEB_EASE]}>↗</Text>}
    </Pressable>
  );
}

function Section({ children, style, onLayout }) {
  return <View onLayout={onLayout} style={[styles.section, style]}>{children}</View>;
}

/** Page-load rise — same timings as home_interiors_world_landing_page.html `.hero … animation: rise` */
function Rise({ children, delay = 0, duration = 900, distance = 24, style }) {
  return (
    <ScrollReveal immediate delay={delay} duration={duration} distance={distance} style={style}>
      {children}
    </ScrollReveal>
  );
}

function Eyebrow({ children, light = false, withRule = false }) {
  if (!withRule) {
    return <Text style={[styles.eyebrow, light && styles.eyebrowLight]}>{children}</Text>;
  }
  return (
    <View style={styles.eyebrowRow}>
      <View style={[styles.eyebrowRule, light && styles.eyebrowRuleLight]} />
      <Text style={[styles.eyebrow, light && styles.eyebrowLight, styles.eyebrowInline]}>{children}</Text>
    </View>
  );
}

function ImageCard({ image, label, title, onPress, style }) {
  const [hovered, setHovered] = useState(false);
  return (
    <Pressable
      onPress={onPress}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      style={({ pressed }) => [styles.imageCard, style, pressed && styles.cardPressed]}
    >
      <Image
        source={{ uri: image }}
        style={[styles.coverImage, WEB_IMG_EASE, hovered && styles.coverImageHover]}
        resizeMode="cover"
      />
      <LinearGradient
        colors={['transparent', 'rgba(20,19,17,0.68)']}
        locations={[0.35, 1]}
        style={styles.imageShade}
        pointerEvents="none"
      />
      <View style={styles.imageCaption} pointerEvents="none">
        <Text style={styles.imageLabel}>{label}</Text>
        <Text style={styles.imageTitle}>{title}</Text>
      </View>
    </Pressable>
  );
}

function TextLink({ children, onPress }) {
  const [hovered, setHovered] = useState(false);
  return (
    <Pressable
      onPress={onPress}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      style={[styles.textLink, hovered && styles.textLinkHover]}
    >
      <Text style={[styles.textLinkText, hovered && styles.textLinkTextHover]}>{children}</Text>
    </Pressable>
  );
}

function AudienceCard({ title, body, image, mobile }) {
  const [hovered, setHovered] = useState(false);
  return (
    <Pressable
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      style={[styles.audienceCard, mobile && styles.audienceCardMobile, hovered && styles.audienceCardHover]}
    >
      <Image source={{ uri: image }} style={[styles.audienceImage, WEB_IMG_EASE, hovered && styles.coverImageHover]} resizeMode="cover" />
      <View style={styles.audienceCopy}>
        <Text style={styles.audienceTitle}>{title}</Text>
        <Text style={styles.audienceBody}>{body}</Text>
      </View>
    </Pressable>
  );
}

export default function HomeView({ navigation }) {
  const { width } = useWindowDimensions();
  const isMobile = width < 700;
  const isTablet = width >= 700 && width < 1024;
  const scrollRef = useRef(null);
  const positions = useRef({});
  const scrollY = useRef(new Animated.Value(0)).current;
  const heroZoom = useRef(new Animated.Value(1.04)).current;
  const floatIn = useRef(new Animated.Value(0)).current;
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    Animated.timing(heroZoom, {
      toValue: 1,
      duration: 12000,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start();
    Animated.timing(floatIn, {
      toValue: 1,
      duration: 1000,
      delay: 800,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();

    if (Platform.OS !== 'web' || typeof document === 'undefined') return undefined;
    const id = 'hiw-micro-motion';
    if (document.getElementById(id)) return undefined;
    const style = document.createElement('style');
    style.id = id;
    style.textContent = `
      @keyframes hiwPulse {
        0% { box-shadow: 0 0 0 0 rgba(120,133,109,0.45); }
        70% { box-shadow: 0 0 0 8px rgba(120,133,109,0); }
        100% { box-shadow: 0 0 0 0 rgba(120,133,109,0); }
      }
    `;
    document.head.appendChild(style);
    return undefined;
  }, [floatIn, heroZoom]);

  const go = (screen, params) => navigation?.navigate?.(screen, params);
  const savePosition = (id) => (event) => {
    positions.current[id] = event.nativeEvent.layout.y;
  };
  const scrollTo = (id) => {
    const y = positions.current[id];
    if (typeof y === 'number') scrollRef.current?.scrollTo({ y: Math.max(0, y - 70), animated: true });
  };

  const floatStyle = {
    opacity: floatIn,
    transform: [
      { translateX: floatIn.interpolate({ inputRange: [0, 1], outputRange: [25, 0] }) },
      { translateY: floatIn.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) },
    ],
  };

  return (
    <Animated.ScrollView
      ref={scrollRef}
      style={styles.root}
      contentContainerStyle={styles.rootContent}
      showsVerticalScrollIndicator={false}
      scrollEventThrottle={16}
      onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true })}
    >
      <Header navigation={navigation} scrollY={scrollY} />

      <View style={[styles.hero, isMobile && styles.heroMobile]} onLayout={savePosition('home')}>
        <Animated.Image
          source={{ uri: IMAGES.hero }}
          style={[styles.heroImage, { transform: [{ scale: heroZoom }] }]}
          resizeMode="cover"
        />
        <LinearGradient
          colors={[
            'rgba(245,241,234,0.96)',
            'rgba(245,241,234,0.87)',
            'rgba(245,241,234,0.18)',
            'rgba(0,0,0,0.08)',
          ]}
          locations={[0, 0.39, 0.72, 1]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={styles.heroWash}
          pointerEvents="none"
        />
        <View style={styles.heroInner}>
          <Rise delay={0} duration={900}>
            <Eyebrow withRule>AI Design Studio · Smart Calculator · Verified Professionals</Eyebrow>
          </Rise>
          <Rise delay={150} duration={900}>
            <Text style={[styles.heroTitle, isMobile && styles.heroTitleMobile]}>See your room{'\n'}reimagined before{'\n'}you spend a rupee.</Text>
          </Rise>
          <Rise delay={320} duration={900}>
            <Text style={styles.heroLead}>Upload a photo, get 4 AI-designed concepts in your style, price it instantly with a trusted calculator, and shop the look.</Text>
          </Rise>
          <Rise delay={480} duration={900}>
            <View style={styles.buttonRow}>
              <Button dark onPress={() => go('AIDesignStudioStart')}>Upload Your Space</Button>
              <Button onPress={() => go('AIDesignStudioStart', { sample: true })}>Try a Sample Room</Button>
            </View>
          </Rise>
          <Rise delay={600} duration={900}>
            <Text style={styles.heroNote}>A more thoughtful way to design the space you call home.</Text>
          </Rise>
        </View>
        <Animated.View style={[styles.aiFloat, isMobile && styles.aiFloatMobile, floatStyle]}>
          <View style={styles.aiFloatTop}>
            <View style={styles.aiFloatLive}>
              <View style={styles.liveDot} />
              <Text style={styles.aiFloatTitle}>Your AI concepts</Text>
            </View>
            <Text style={styles.aiFloatCount}>01 / 04</Text>
          </View>
          <Image source={{ uri: IMAGES.concept }} style={styles.aiMain} resizeMode="cover" />
          <View style={styles.aiThumbs}>{[IMAGES.living, IMAGES.concept, IMAGES.final, IMAGES.professional].map((image) => <Image key={image} source={{ uri: image }} style={styles.aiThumb} resizeMode="cover" />)}</View>
        </Animated.View>
      </View>

      <Section style={styles.inspiration} onLayout={savePosition('inspiration')}>
        <ScrollReveal>
          <View style={styles.sectionHead}>
            <Eyebrow>A more personal way to begin</Eyebrow>
            <Text style={styles.sectionTitle}>Start with the feeling,{'\n'}then make it real.</Text>
            <Text style={styles.lead}>Save the screenshots, collect the ideas, and turn a vague “something like this” into a room you can actually plan.</Text>
          </View>
        </ScrollReveal>
        <View style={[styles.inspirationGrid, isMobile && styles.inspirationGridMobile]}>
          <ScrollReveal style={styles.inspirationMain}>
            <ImageCard image={IMAGES.living} label="Living room · Scandinavian" title="Find your point of view" onPress={() => scrollTo('gallery')} style={{ flex: 1 }} />
          </ScrollReveal>
          <View style={styles.inspirationSide}>
            <ScrollReveal delay={120} style={{ flex: 1 }}>
              <ImageCard image={IMAGES.kitchen} label="Kitchen · Warm industrial" title="Made for living" onPress={() => scrollTo('gallery')} style={{ flex: 1 }} />
            </ScrollReveal>
            <ScrollReveal delay={240} style={{ flex: 1 }}>
              <ImageCard image={IMAGES.bedroom} label="Bedroom · Modern minimal" title="Room to unwind" onPress={() => scrollTo('gallery')} style={{ flex: 1 }} />
            </ScrollReveal>
          </View>
        </View>
        <ScrollReveal>
          <Text style={styles.microLine}>Real spaces. Considered details. A better place to start.</Text>
        </ScrollReveal>
      </Section>

      <Section style={styles.features} onLayout={savePosition('studio')}>
        <ScrollReveal>
          <View style={styles.sectionHead}>
            <Eyebrow>One platform, not just a directory</Eyebrow>
            <Text style={styles.sectionTitle}>Everything before you{'\n'}ever need to hire someone.</Text>
            <Text style={styles.lead}>Most platforms stop at a list of professionals. We help you reach a confident decision first.</Text>
          </View>
        </ScrollReveal>
        {[
          ['01 / HIW', 'AI Design Studio', 'Upload a room photo and get four distinct AI-designed concepts in your chosen style, each with a matched shopping list. Explore possibilities before making a commitment.', IMAGES.final, () => go('AIDesignStudioStart')],
          ['02 / HIW', 'Smart Calculator', 'Fifteen estimator tools built on the formulas working interior design businesses actually use — a real BOQ, not a guess.', IMAGES.concept, () => go('QuickEstimate')],
          ['03 / HIW', 'Professional Discovery', 'Browse verified interior designers, architects and contractors by city and specialization, view real portfolios, and send an enquiry directly.', IMAGES.professional, () => go('Professionals')],
        ].map((feature, index) => (
          <View key={feature[0]} style={[styles.featureRow, isMobile && styles.featureRowMobile]}>
            <ScrollReveal style={[styles.featureVisual, index % 2 === 1 && !isMobile && styles.featureVisualReverse]}>
              <Image source={{ uri: feature[3] }} style={styles.featureImage} resizeMode="cover" />
              <View style={styles.visualTag}><Text style={styles.visualTagText}>{feature[0]} · {index === 0 ? 'Imagine differently' : index === 1 ? 'Plan with clarity' : 'Build with confidence'}</Text></View>
            </ScrollReveal>
            <ScrollReveal delay={120} style={styles.featureCopy}>
              <Text style={styles.featureNumber}>{feature[0]}</Text>
              <Text style={styles.featureTitle}>{feature[1]}</Text>
              <Text style={styles.featureBody}>{feature[2]}</Text>
              <TextLink onPress={feature[4]}>{index === 0 ? 'Start Designing' : index === 1 ? 'Get a Quick Estimate' : 'Find a Professional'}  →</TextLink>
            </ScrollReveal>
          </View>
        ))}
      </Section>

      <Section style={styles.how} onLayout={savePosition('how')}>
        <ScrollReveal>
          <View style={[styles.sectionHead, styles.centerHead]}>
            <Eyebrow>How it works</Eyebrow>
            <Text style={styles.sectionTitle}>Four steps, start to finish.</Text>
            <Text style={styles.lead}>Move from an empty room to a plan you can feel confident about — without opening ten different tabs.</Text>
          </View>
        </ScrollReveal>
        <View style={[styles.steps, (isMobile || isTablet) && styles.stepsStack]}>
          {STEPS.map((step, index) => (
            <ScrollReveal key={step[0]} delay={index * 120} style={styles.step}>
              <View style={styles.stepImageWrap}><Image source={{ uri: step[3] }} style={styles.stepImage} resizeMode="cover" /><View style={styles.stepNum}><Text style={styles.stepNumText}>{step[0]}</Text></View></View>
              <Text style={styles.stepTitle}>{step[1]}</Text>
              <Text style={styles.stepBody}>{step[2]}</Text>
              {index < STEPS.length - 1 && !isMobile && <View style={styles.stepConnector} />}
            </ScrollReveal>
          ))}
        </View>
      </Section>

      <Section style={styles.gallery} onLayout={savePosition('gallery')}>
        <ScrollReveal>
          <View style={styles.sectionHead}>
            <Eyebrow>From the studio</Eyebrow>
            <Text style={styles.sectionTitle}>Concepts our AI has imagined.</Text>
            <Text style={styles.lead}>A glimpse of the range Gemini produces across room types and styles.</Text>
          </View>
        </ScrollReveal>
         <View style={[styles.galleryGrid, isMobile && styles.galleryGridMobile]}>
           <ScrollReveal style={[styles.galleryLarge, isMobile && styles.galleryLargeMobile]}>
            <ImageCard image={SAMPLE_DESIGNS[0].imageUrl} label="Scandinavian" title="Scandinavian Calm" style={{ flex: 1 }} />
          </ScrollReveal>
           <View style={[styles.galleryRight, isMobile && styles.galleryRightMobile]}>
             <View style={styles.galleryRightTop}>
               <ScrollReveal delay={120} style={styles.gallerySmall}>
                 <ImageCard image={SAMPLE_DESIGNS[1].imageUrl} label="Industrial" title="Warm Industrial" style={{ flex: 1 }} />
               </ScrollReveal>
               <ScrollReveal delay={240} style={styles.gallerySmall}>
                 <ImageCard image={SAMPLE_DESIGNS[2].imageUrl} label="Minimal" title="Modern Minimal" style={{ flex: 1 }} />
               </ScrollReveal>
             </View>
             <ScrollReveal delay={120} style={[styles.galleryWide, isMobile && styles.galleryWideMobile]}>
               <ImageCard image={SAMPLE_DESIGNS[3].imageUrl} label="Luxury" title="Contemporary Luxe" style={{ flex: 1 }} />
             </ScrollReveal>
           </View>
        </View>
      </Section>

      <Section style={styles.calculator} onLayout={savePosition('calculator')}>
        <View style={[styles.calcGrid, isMobile && styles.calcGridMobile]}>
          <ScrollReveal style={styles.calcCopy}>
            <Eyebrow light>Smart calculator</Eyebrow>
            <Text style={styles.darkTitle}>Know your budget{'\n'}in minutes.</Text>
            <Text style={styles.darkLead}>Our Smart Calculator turns room dimensions into a real BOQ and client-ready quotation — the same formulas used by working interior design businesses.</Text>
            <View style={styles.buttonRow}><Button inverse onPress={() => go('QuickEstimate')}>Get a Quick Estimate</Button><Button lightFill onPress={() => go('Calculator')}>Open Full Calculator</Button></View>
          </ScrollReveal>
          <ScrollReveal delay={120} style={{ flex: 0.9 }}>
            <View style={styles.calcPreview}>
              <View style={styles.calcTop}><Text style={styles.calcTopText}>Project estimate</Text><Text style={styles.calcTopText}>Sample 3BHK · 2026</Text></View>
              <View style={styles.calcNumbers}><View style={styles.calcStat}><Text style={styles.calcStatLabel}>Carpet area</Text><Text style={styles.calcStatValue}>888 sq ft</Text></View><View style={styles.calcStat}><Text style={styles.calcStatLabel}>Estimated BOQ</Text><Text style={styles.calcStatValue}>₹6,73,373</Text></View></View>
              <Text style={styles.calcHeading}>Project cost breakdown</Text>
              {[['Materials', '40%'], ['Labour', '30%'], ['Finishing', '20%'], ['Other', '10%']].map(([label, percent]) => <View key={label} style={styles.barRow}><Text style={styles.barLabel}>{label}</Text><View style={styles.bar}><View style={[styles.barFill, { width: percent }]} /></View><Text style={styles.barPercent}>{percent}</Text></View>)}
              <Text style={styles.calcFoot}>Illustrative sample estimate · 10/40/40/10 stage split</Text>
            </View>
          </ScrollReveal>
        </View>
      </Section>

      <Section style={styles.audience} onLayout={savePosition('professionals')}>
        <ScrollReveal>
          <View style={styles.sectionHead}><Eyebrow>Built for everyone involved</Eyebrow><Text style={styles.sectionTitle}>Whether you’re planning{'\n'}or building.</Text></View>
        </ScrollReveal>
        <View style={[styles.audienceGrid, isMobile && styles.audienceGridMobile]}>
          {[['Homeowners', 'Visualise a room before you commit a rupee, price it honestly, and bring in help only when you need it.', IMAGES.living], ['Interior Designers', 'Pitch concepts faster with AI renders and hand clients a professional, itemised quotation in minutes.', IMAGES.concept], ['Architects', 'Use the Smart Calculator for accurate material and labour estimates across every room of a project.', IMAGES.professional]].map(([title, body, image], index) => (
            <ScrollReveal key={title} delay={index * 120} style={{ flex: 1 }}>
              <AudienceCard title={title} body={body} image={image} mobile={isMobile} />
            </ScrollReveal>
          ))}
        </View>
      </Section>

      <Section style={styles.faq} onLayout={savePosition('faq')}>
        <View style={[styles.faqGrid, isMobile && styles.faqGridMobile]}>
          <ScrollReveal style={styles.faqIntro}>
            <Eyebrow>Good to know</Eyebrow>
            <Text style={styles.sectionTitle}>Questions before{'\n'}you begin?</Text>
            <Text style={styles.lead}>A quick guide to getting the most out of Home Interiors World.</Text>
            <View style={styles.faqNote}><Text style={styles.faqNoteText}>Still unsure? Start with a sample room — no login required.</Text></View>
          </ScrollReveal>
          <ScrollReveal delay={120} style={styles.faqList}>
            {FAQS.map(([question, answer], index) => {
              const open = openFaq === index;
              return (
                <Pressable key={question} onPress={() => setOpenFaq(open ? -1 : index)} style={[styles.faqItem, open && styles.faqItemOpen]}>
                  <View style={styles.faqQuestionRow}><Text style={styles.faqQuestion}>{question}</Text><Text style={styles.faqToggle}>{open ? '−' : '+'}</Text></View>
                  {open && <Text style={styles.faqAnswer}>{answer}</Text>}
                </Pressable>
              );
            })}
          </ScrollReveal>
        </View>
      </Section>

      <ScrollReveal>
        <View style={styles.finalCta}>
          <Image source={{ uri: IMAGES.final }} style={styles.finalImage} resizeMode="cover" /><View style={styles.finalShade} />
          <View style={styles.finalInner}><Eyebrow light>Your space. Your point of view.</Eyebrow><Text style={styles.finalTitle}>See your room reimagined today.</Text><Text style={styles.finalBody}>No login needed to get started — upload a photo or try a sample room.</Text><View style={styles.buttonRow}><Button dark onPress={() => go('AIDesignStudioStart')}>Start Designing</Button><Button inverse onPress={() => go('QuickEstimate')}>Get a Quick Estimate</Button></View></View>
        </View>
      </ScrollReveal>
      <Footer />
    </Animated.ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F5F1EA' },
  rootContent: { flexGrow: 1 },
  section: { width: '100%', maxWidth: MAX_WIDTH, marginHorizontal: 'auto', paddingHorizontal: SPACE.xl, paddingVertical: 96 },
  hero: { minHeight: 790, width: '100%', position: 'relative', justifyContent: 'center', overflow: 'hidden', backgroundColor: '#D8CFC2' },
  heroMobile: { minHeight: 800, justifyContent: 'flex-start', paddingTop: 140, paddingBottom: 270 },
  heroImage: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  heroWash: { ...StyleSheet.absoluteFillObject },
  heroInner: { width: '100%', maxWidth: MAX_WIDTH, marginHorizontal: 'auto', paddingHorizontal: SPACE.xl, zIndex: 2 },
  eyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 },
  eyebrowRule: { width: 28, height: 1, backgroundColor: '#665747' },
  eyebrowRuleLight: { backgroundColor: '#C6AE91' },
  eyebrow: { color: '#665747', letterSpacing: 1.8, fontSize: 10, lineHeight: 16, fontWeight: '700', textTransform: 'uppercase', marginBottom: 14 },
  eyebrowInline: { marginBottom: 0 },
  eyebrowLight: { color: '#C6AE91' },
  heroTitle: { fontFamily: 'Playfair Display', fontWeight: '400', color: '#252521', fontSize: 68, lineHeight: 70, letterSpacing: -1.5, maxWidth: 700, marginBottom: 22 },
  heroTitleMobile: { fontSize: 48, lineHeight: 51 },
  heroLead: { ...TYPE.body, color: '#5F5B54', maxWidth: 540, lineHeight: 28, marginBottom: 28 },
  buttonRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, alignItems: 'center' },
  button: { minHeight: 48, paddingHorizontal: 21, borderRadius: 3, borderWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, ...WEB_EASE },
  buttonDark: { backgroundColor: '#252521', borderColor: '#252521' },
  buttonLight: { backgroundColor: 'transparent', borderColor: '#252521' },
  buttonInverse: { backgroundColor: 'transparent', borderColor: '#FFF' },
  buttonLightFill: { backgroundColor: '#F5F1EA', borderColor: '#F5F1EA' },
  buttonDarkHover: { backgroundColor: '#665747', borderColor: '#665747', transform: [{ translateY: -2 }] },
  buttonLightHover: { backgroundColor: '#252521', transform: [{ translateY: -2 }] },
  buttonInverseHover: { backgroundColor: '#FFF', transform: [{ translateY: -2 }] },
  buttonLightFillHover: { backgroundColor: '#FFF', borderColor: '#FFF', transform: [{ translateY: -2 }] },
  buttonPressed: { opacity: 0.72, transform: [{ translateY: 1 }] },
  buttonText: { fontSize: 12, fontWeight: '700', letterSpacing: 0.4 },
  buttonDarkText: { color: '#FFF' },
  buttonLightText: { color: '#252521' },
  buttonInverseText: { color: '#FFF' },
  buttonLightFillText: { color: '#252521' },
  buttonLightTextHover: { color: '#FFF' },
  buttonInverseTextHover: { color: '#252521' },
  buttonArrow: { color: '#FFF', fontSize: 17 },
  heroNote: { fontSize: 10, color: '#625D55', marginTop: 18, letterSpacing: 0.5 },
  aiFloat: { position: 'absolute', zIndex: 3, right: '7%', bottom: '12%', width: 270, padding: 13, backgroundColor: 'rgba(255,253,250,0.88)', ...SHADOW.card, ...(Platform.OS === 'web' ? { backdropFilter: 'blur(14px)' } : {}) },
  aiFloatMobile: { right: 18, bottom: 25, width: 220 },
  aiFloatTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 4, paddingBottom: 11 },
  aiFloatLive: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#78856D', ...(Platform.OS === 'web' ? { boxShadow: '0 0 0 0 rgba(120,133,109,0.55)', animationName: 'hiwPulse', animationDuration: '1.8s', animationIterationCount: 'infinite' } : {}) },
  aiFloatTitle: { fontSize: 10, fontWeight: '700', letterSpacing: 0.8, color: '#252521', textTransform: 'uppercase' },
  aiFloatCount: { fontSize: 10, color: '#77736C' },
  aiMain: { height: 130, width: '100%' },
  aiThumbs: { flexDirection: 'row', gap: 6, marginTop: 7 },
  aiThumb: { flex: 1, height: 48, ...(Platform.OS === 'web' ? { transition: 'transform 0.35s ease, opacity 0.35s ease' } : {}) },
  inspiration: { backgroundColor: '#FFFDF9' },
  sectionHead: { maxWidth: 710, marginBottom: 42 },
  centerHead: { alignItems: 'center', marginHorizontal: 'auto', textAlign: 'center' },
  sectionTitle: { fontFamily: 'Playfair Display', fontWeight: '400', color: '#252521', fontSize: 51, lineHeight: 56, letterSpacing: -1.2, marginBottom: 18 },
  lead: { ...TYPE.body, color: '#5F5B54', maxWidth: 540, lineHeight: 28 },
  inspirationGrid: { flexDirection: 'row', gap: 17, height: 480 },
  inspirationGridMobile: { height: 500, flexDirection: 'column' },
  inspirationMain: { flex: 1.15 },
  inspirationSide: { flex: 1, gap: 17 },
  imageCard: { flex: 1, minHeight: 180, position: 'relative', overflow: 'hidden', backgroundColor: '#DDD', cursor: Platform.OS === 'web' ? 'pointer' : undefined },
  coverImage: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  coverImageHover: { transform: [{ scale: 1.06 }] },
  imageShade: { ...StyleSheet.absoluteFillObject },
  imageCaption: { position: 'absolute', zIndex: 2, left: 24, right: 16, bottom: 22 },
  imageLabel: { color: '#FFF', fontSize: 9, letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 7, opacity: 0.85 },
  imageTitle: { color: '#FFF', fontFamily: 'Playfair Display', fontSize: 28 },
  cardPressed: { opacity: 0.86 },
  microLine: { fontSize: 11, color: '#77736C', marginTop: 20, letterSpacing: 0.5 },
  features: { backgroundColor: '#F5F1EA' },
  featureRow: { flexDirection: 'row', gap: 80, alignItems: 'center', paddingVertical: 45, borderTopWidth: 1, borderTopColor: 'rgba(37,37,33,0.13)' },
  featureRowMobile: { flexDirection: 'column', gap: 28, alignItems: 'stretch' },
  featureVisual: { flex: 1.05, minHeight: 420, position: 'relative' },
  featureVisualReverse: { order: 2 },
  featureImage: { width: '100%', height: 420, ...WEB_IMG_EASE },
  visualTag: { position: 'absolute', left: -18, bottom: 20, paddingHorizontal: 19, paddingVertical: 15, backgroundColor: '#FFFDF9', ...SHADOW.card },
  visualTagText: { fontSize: 10, color: '#665747', letterSpacing: 1, textTransform: 'uppercase' },
  featureCopy: { flex: 0.95, maxWidth: 470 },
  featureNumber: { fontFamily: 'Playfair Display', color: '#B69A7A', fontSize: 13, letterSpacing: 2 },
  featureTitle: { fontFamily: 'Playfair Display', color: '#252521', fontSize: 45, lineHeight: 50, marginVertical: 12 },
  featureBody: { color: '#77736C', fontSize: 14, lineHeight: 27 },
  textLink: { alignSelf: 'flex-start', marginTop: 16, paddingBottom: 7, borderBottomWidth: 1, borderBottomColor: '#665747', ...WEB_EASE },
  textLinkHover: { borderBottomColor: '#252521', transform: [{ translateX: 2 }] },
  textLinkText: { color: '#252521', fontSize: 11, fontWeight: '700', letterSpacing: 1, ...WEB_EASE },
  textLinkTextHover: { color: '#665747' },
  how: { backgroundColor: '#E9E2D8' },
  steps: { flexDirection: 'row', gap: 0, maxWidth: 1120, width: '100%', marginHorizontal: 'auto' },
  stepsStack: { flexDirection: 'column', gap: 22 },
  step: { flex: 1, paddingRight: 24, position: 'relative' },
  stepImageWrap: { height: 128, marginBottom: 20, position: 'relative' },
  stepImage: { width: '100%', height: '100%' },
  stepNum: { position: 'absolute', top: 10, left: 10, width: 35, height: 35, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: '#252521', borderWidth: 1, borderColor: '#252521' },
  stepNumText: { color: '#FFF', fontFamily: 'Playfair Display', fontSize: 15 },
  stepTitle: { color: '#252521', fontFamily: 'Playfair Display', fontSize: 25, marginBottom: 10 },
  stepBody: { color: '#716B62', fontSize: 12, lineHeight: 21, maxWidth: 210 },
  stepConnector: { position: 'absolute', top: 64, right: 0, width: 25, height: 1, backgroundColor: '#B9AD9C' },
  gallery: { backgroundColor: '#FFFDF9' },
   galleryGrid: { flexDirection: 'row', gap: 15, height: 505, alignItems: 'stretch' },
   galleryGridMobile: { flexDirection: 'column', flexWrap: 'nowrap', height: 700 },
   galleryLarge: { flex: 0.95, minWidth: 0, height: '100%' },
   galleryLargeMobile: { flex: 0, height: 260 },
   galleryRight: { flex: 1.05, minWidth: 0, gap: 15 },
   galleryRightMobile: { flex: 0, gap: 15 },
   galleryRightTop: { flexDirection: 'row', gap: 15, height: 230 },
   gallerySmall: { flex: 1, minWidth: 0 },
   galleryWide: { flex: 1, minWidth: 0, height: 260 },
   galleryWideMobile: { flex: 0, height: 220 },
  calculator: { backgroundColor: '#272722', maxWidth: '100%' },
  calcGrid: { maxWidth: 1180, width: '100%', marginHorizontal: 'auto', flexDirection: 'row', gap: 80, alignItems: 'center', paddingHorizontal: SPACE.xl },
  calcGridMobile: { flexDirection: 'column', gap: 38, alignItems: 'stretch' },
  calcCopy: { flex: 1 },
  darkTitle: { fontFamily: 'Playfair Display', color: '#F5F1EA', fontSize: 55, lineHeight: 60, marginBottom: 18 },
  darkLead: { color: '#C3BDB2', fontSize: 16, lineHeight: 28, maxWidth: 540 },
  darkCalcButton: { backgroundColor: '#F5F1EA', borderColor: '#F5F1EA' },
  calcPreview: { flex: 0.9, backgroundColor: '#F8F5EF', padding: 28, ...SHADOW.card, transform: [{ rotate: '1deg' }] },
  calcTop: { flexDirection: 'row', justifyContent: 'space-between', paddingBottom: 18, borderBottomWidth: 1, borderBottomColor: 'rgba(37,37,33,0.13)' },
  calcTopText: { color: '#252521', fontSize: 10, letterSpacing: 0.8, textTransform: 'uppercase' },
  calcNumbers: { flexDirection: 'row', gap: 10, marginVertical: 20 },
  calcStat: { flex: 1, backgroundColor: '#EEE8DE', padding: 17 },
  calcStatLabel: { color: '#777', fontSize: 10, marginBottom: 8 },
  calcStatValue: { color: '#252521', fontFamily: 'Playfair Display', fontSize: 23 },
  calcHeading: { color: '#252521', fontFamily: 'Playfair Display', fontSize: 22, marginBottom: 18 },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: 13, marginVertical: 7 },
  barLabel: { width: 75, color: '#716B62', fontSize: 10 },
  bar: { height: 5, flex: 1, backgroundColor: '#E5DED3' },
  barFill: { height: '100%', backgroundColor: '#A58B6C' },
  barPercent: { width: 28, color: '#252521', fontSize: 10, textAlign: 'right' },
  calcFoot: { color: '#8C857A', fontSize: 9, marginTop: 20 },
  audience: { backgroundColor: '#F5F1EA' },
  audienceGrid: { flexDirection: 'row', gap: 17 },
  audienceGridMobile: { flexDirection: 'column' },
  audienceCard: { flex: 1, backgroundColor: '#FFFDF9', ...WEB_EASE, overflow: 'hidden' },
  audienceCardHover: { transform: [{ translateY: -3 }], ...(Platform.OS === 'web' ? { boxShadow: '0 18px 40px rgba(43,36,27,0.10)' } : {}) },
  audienceCardMobile: { flexDirection: 'row', minHeight: 190 },
  audienceImage: { width: '100%', height: 250 },
  audienceCopy: { padding: 22 },
  audienceTitle: { fontFamily: 'Playfair Display', color: '#252521', fontSize: 27, marginBottom: 9 },
  audienceBody: { color: '#77736C', fontSize: 12, lineHeight: 21 },
  faq: { backgroundColor: '#FFFDF9' },
  faqGrid: { flexDirection: 'row', gap: 90, maxWidth: 1120, width: '100%', marginHorizontal: 'auto' },
  faqGridMobile: { flexDirection: 'column', gap: 25 },
  faqIntro: { flex: 0.8 },
  faqList: { flex: 1.2, borderTopWidth: 1, borderTopColor: 'rgba(37,37,33,0.13)' },
  faqNote: { marginTop: 28, padding: 18, backgroundColor: '#F5F1EA' },
  faqNoteText: { fontSize: 11, color: '#665747' },
  faqItem: { borderBottomWidth: 1, borderBottomColor: 'rgba(37,37,33,0.13)', paddingVertical: 22 },
  faqItemOpen: { backgroundColor: '#FBF8F3' },
  faqQuestionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 6 },
  faqQuestion: { flex: 1, color: '#252521', fontSize: 14, fontWeight: '600' },
  faqToggle: { color: '#252521', fontSize: 22, fontWeight: '300', paddingLeft: 18 },
  faqAnswer: { color: '#77736C', fontSize: 13, lineHeight: 23, paddingHorizontal: 6, paddingTop: 14, paddingRight: 30 },
  finalCta: { minHeight: 510, position: 'relative', justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
  finalImage: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  finalShade: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(25,24,21,0.52)' },
  finalInner: { zIndex: 2, alignItems: 'center', paddingHorizontal: SPACE.xl, maxWidth: 850 },
  finalTitle: { color: '#FFF', fontFamily: 'Playfair Display', textAlign: 'center', fontSize: 55, lineHeight: 60, marginBottom: 15 },
  finalBody: { color: '#EEE9E1', fontSize: 14, textAlign: 'center', marginBottom: 26 },
});
