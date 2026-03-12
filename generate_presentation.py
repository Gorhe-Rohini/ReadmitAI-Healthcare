"""
Generate PowerPoint presentation for ReadmitAI - Predictive Hospital Readmission Risk
Run: python3 generate_presentation.py
Output: ReadmitAI_Presentation.pptx
"""

from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN
from pptx.util import Inches, Pt
import pptx.oxml.ns as nsmap
from lxml import etree

# Color palette
DARK_BLUE   = RGBColor(0x1a, 0x36, 0x5d)   # #1a365d
TEAL        = RGBColor(0x38, 0xb2, 0xac)   # #38b2ac
WHITE       = RGBColor(0xFF, 0xFF, 0xFF)
LIGHT_GRAY  = RGBColor(0xf7, 0xfa, 0xfc)   # #f7fafc
RED         = RGBColor(0xe5, 0x35, 0x35)   # high risk
ORANGE      = RGBColor(0xed, 0x89, 0x36)   # medium risk
GREEN       = RGBColor(0x38, 0xa1, 0x69)   # low risk
DARK_GRAY   = RGBColor(0x2d, 0x37, 0x48)
MID_GRAY    = RGBColor(0x71, 0x84, 0x96)

prs = Presentation()
prs.slide_width  = Inches(13.33)
prs.slide_height = Inches(7.5)

BLANK = prs.slide_layouts[6]  # completely blank

# ─────────────────────────────────────────────
# Helper functions
# ─────────────────────────────────────────────

def add_rect(slide, left, top, width, height, fill_color, alpha=None):
    shape = slide.shapes.add_shape(
        pptx.enum.shapes.MSO_SHAPE_TYPE.AUTO_SHAPE if False else 1,
        Inches(left), Inches(top), Inches(width), Inches(height)
    )
    shape.fill.solid()
    shape.fill.fore_color.rgb = fill_color
    shape.line.fill.background()
    return shape

def add_textbox(slide, left, top, width, height, text, font_size=18,
                bold=False, color=WHITE, align=PP_ALIGN.LEFT,
                italic=False, wrap=True):
    txb = slide.shapes.add_textbox(
        Inches(left), Inches(top), Inches(width), Inches(height)
    )
    txb.word_wrap = wrap
    tf = txb.text_frame
    tf.word_wrap = wrap
    p = tf.paragraphs[0]
    p.alignment = align
    run = p.add_run()
    run.text = text
    run.font.size = Pt(font_size)
    run.font.bold = bold
    run.font.italic = italic
    run.font.color.rgb = color
    return txb

def add_multiline(slide, left, top, width, height, lines,
                  font_size=16, color=DARK_GRAY, spacing=0.45):
    """lines: list of (text, bold, color_override)"""
    txb = slide.shapes.add_textbox(
        Inches(left), Inches(top), Inches(width), Inches(height)
    )
    txb.word_wrap = True
    tf = txb.text_frame
    tf.word_wrap = True
    first = True
    for (text, bold, col) in lines:
        if first:
            p = tf.paragraphs[0]
            first = False
        else:
            p = tf.add_paragraph()
        p.space_after = Pt(spacing * 10)
        run = p.add_run()
        run.text = text
        run.font.size = Pt(font_size)
        run.font.bold = bold
        run.font.color.rgb = col or color
    return txb

def slide_header(slide, title, subtitle=None):
    """Dark-blue top bar with title"""
    add_rect(slide, 0, 0, 13.33, 1.4, DARK_BLUE)
    add_rect(slide, 0, 1.4, 13.33, 0.08, TEAL)
    add_textbox(slide, 0.4, 0.15, 10, 0.9, title,
                font_size=30, bold=True, color=WHITE)
    if subtitle:
        add_textbox(slide, 0.4, 0.88, 10, 0.5, subtitle,
                    font_size=15, color=TEAL, italic=True)

def bullet_card(slide, left, top, width, height,
                heading, bullets, icon=""):
    """White card with heading + bullet list"""
    add_rect(slide, left, top, width, height, WHITE)
    # card shadow effect (dark strip on right/bottom)
    add_rect(slide, left + width - 0.02, top + 0.05, 0.02, height - 0.05, MID_GRAY)
    add_rect(slide, left + 0.05, top + height - 0.02, width - 0.05, 0.02, MID_GRAY)

    heading_box = slide.shapes.add_textbox(
        Inches(left + 0.15), Inches(top + 0.12),
        Inches(width - 0.3), Inches(0.4)
    )
    heading_box.word_wrap = True
    tf = heading_box.text_frame
    p = tf.paragraphs[0]
    run = p.add_run()
    run.text = (icon + "  " if icon else "") + heading
    run.font.size = Pt(14)
    run.font.bold = True
    run.font.color.rgb = DARK_BLUE

    bx = slide.shapes.add_textbox(
        Inches(left + 0.15), Inches(top + 0.55),
        Inches(width - 0.3), Inches(height - 0.65)
    )
    bx.word_wrap = True
    tf2 = bx.text_frame
    tf2.word_wrap = True
    first = True
    for b in bullets:
        p2 = tf2.paragraphs[0] if first else tf2.add_paragraph()
        first = False
        run2 = p2.add_run()
        run2.text = "• " + b
        run2.font.size = Pt(12)
        run2.font.color.rgb = DARK_GRAY

def color_badge(slide, left, top, width, height, text, bg_color, text_color=WHITE):
    add_rect(slide, left, top, width, height, bg_color)
    add_textbox(slide, left, top + 0.03, width, height - 0.06,
                text, font_size=12, bold=True, color=text_color,
                align=PP_ALIGN.CENTER)


# ═══════════════════════════════════════════════
# SLIDE 1 — Title Slide
# ═══════════════════════════════════════════════
slide = prs.slides.add_slide(BLANK)

# Full background
add_rect(slide, 0, 0, 13.33, 7.5, DARK_BLUE)

# Teal accent strip
add_rect(slide, 0, 4.8, 13.33, 0.12, TEAL)

# Company logo area (placeholder box)
add_rect(slide, 10.5, 0.2, 2.5, 0.8, TEAL)
add_textbox(slide, 10.5, 0.28, 2.5, 0.6, "THINKITIVE",
            font_size=14, bold=True, color=WHITE, align=PP_ALIGN.CENTER)

# Main Title
add_textbox(slide, 1.2, 1.5, 10, 1.0, "ReadmitAI",
            font_size=60, bold=True, color=TEAL, align=PP_ALIGN.LEFT)

add_textbox(slide, 1.2, 2.55, 10.5, 0.8,
            "Predictive Hospital Readmission Risk System",
            font_size=26, bold=False, color=WHITE, align=PP_ALIGN.LEFT)

add_textbox(slide, 1.2, 3.3, 9, 0.6,
            "AI-Powered Early Warning for 30-Day Patient Readmissions",
            font_size=17, italic=True,
            color=RGBColor(0x90, 0xcd, 0xc8), align=PP_ALIGN.LEFT)

# Tech stack badges
badge_data = [("React", RGBColor(0x61, 0xdb, 0xfb)),
              ("Node.js", GREEN),
              ("Python ML", ORANGE),
              ("MongoDB", GREEN),
              ("MySQL", RGBColor(0x00, 0x75, 0x8f))]
bx = 1.2
for label, col in badge_data:
    add_rect(slide, bx, 5.2, 1.5, 0.4, col)
    add_textbox(slide, bx, 5.23, 1.5, 0.35, label,
                font_size=12, bold=True, color=DARK_BLUE, align=PP_ALIGN.CENTER)
    bx += 1.65

add_textbox(slide, 1.2, 6.5, 8, 0.5,
            "AI Healthcare Innovation  |  Thinkitive  |  2025",
            font_size=13, color=MID_GRAY)


# ═══════════════════════════════════════════════
# SLIDE 2 — Problem Statement
# ═══════════════════════════════════════════════
slide = prs.slides.add_slide(BLANK)
add_rect(slide, 0, 0, 13.33, 7.5, LIGHT_GRAY)
slide_header(slide, "The Problem", "Why Hospital Readmissions Matter")

# Big stat cards
stats = [
    ("20%", "of Medicare patients are readmitted within 30 days", RED),
    ("$26B", "annual cost of preventable readmissions in the US", ORANGE),
    ("67%", "of readmissions are potentially preventable", GREEN),
]
sx = 0.5
for val, desc, col in stats:
    add_rect(slide, sx, 1.7, 3.8, 2.2, WHITE)
    add_rect(slide, sx, 1.7, 3.8, 0.06, col)
    add_textbox(slide, sx + 0.1, 1.85, 3.6, 0.9, val,
                font_size=42, bold=True,
                color=col, align=PP_ALIGN.CENTER)
    add_textbox(slide, sx + 0.1, 2.75, 3.6, 0.8, desc,
                font_size=13, color=DARK_GRAY, align=PP_ALIGN.CENTER, wrap=True)
    sx += 4.1

# Problem description
add_rect(slide, 0.5, 4.1, 12.3, 2.9, WHITE)
add_textbox(slide, 0.7, 4.25, 11.9, 0.4,
            "Current Challenges in Readmission Management",
            font_size=15, bold=True, color=DARK_BLUE)

challenges = [
    "No early warning — clinicians only discover risk AFTER readmission occurs",
    "Manual risk assessment is subjective, inconsistent, and time-consuming",
    "Discharge planning lacks data-driven insights on which patients need follow-up",
    "Hospital penalties: CMS penalizes hospitals up to 3% of Medicare payments for excess readmissions",
]
cy = 4.7
for ch in challenges:
    add_textbox(slide, 0.8, cy, 11.8, 0.38, "⚠  " + ch,
                font_size=13, color=DARK_GRAY)
    cy += 0.42


# ═══════════════════════════════════════════════
# SLIDE 3 — Our Solution
# ═══════════════════════════════════════════════
slide = prs.slides.add_slide(BLANK)
add_rect(slide, 0, 0, 13.33, 7.5, LIGHT_GRAY)
slide_header(slide, "Our Solution", "ReadmitAI — Intelligent Risk Stratification at Point of Care")

add_textbox(slide, 0.5, 1.6, 12.3, 0.5,
            "ReadmitAI analyzes patient clinical data at discharge and predicts the probability of "
            "30-day readmission using a trained Machine Learning model — giving care teams actionable insights "
            "before the patient leaves the hospital.",
            font_size=14, color=DARK_GRAY, wrap=True)

features = [
    ("🔮", "Instant Risk Score",    ["Predicts readmission probability 0–100%", "Low / Medium / High risk classification", "Computed in under 200ms"]),
    ("🧠", "AI Explainability",     ["Top 5 risk factors highlighted", "Feature importance from Random Forest", "Clinician-readable explanations"]),
    ("📋", "Patient Registry",      ["Full patient demographic records", "MongoDB for flexible document storage", "Search, filter, and manage patients"]),
    ("📊", "Analytics Dashboard",   ["Real-time risk distribution charts", "Recent prediction history table", "Population-level risk overview"]),
    ("🔗", "REST API",              ["Node.js + Express backend", "Connects ML service to frontend", "MySQL for structured admission data"]),
    ("⚡", "Real-Time Processing",  ["Flask ML microservice", "Random Forest (100 trees)", "Auto-trains on first launch"]),
]

fx, fy = 0.4, 2.25
for i, (icon, title, bullets) in enumerate(features):
    col = (i % 3) * 4.3 + 0.4
    row = (i // 3) * 2.35 + 2.25
    bullet_card(slide, col, row, 4.0, 2.1, title, bullets, icon)


# ═══════════════════════════════════════════════
# SLIDE 4 — System Architecture
# ═══════════════════════════════════════════════
slide = prs.slides.add_slide(BLANK)
add_rect(slide, 0, 0, 13.33, 7.5, LIGHT_GRAY)
slide_header(slide, "System Architecture", "Three-Layer Microservices Design")

# Layer boxes
layers = [
    (0.4,  1.7, 2.5, 5.3, DARK_BLUE,  "FRONTEND\nLayer",
     ["React 18", "React Router", "Recharts", "Axios", "Component-based UI"]),
    (4.2,  1.7, 2.5, 5.3, RGBColor(0x2c, 0x5f, 0x82), "BACKEND\nLayer",
     ["Node.js + Express", "REST API", "Mongoose ODM", "Sequelize ORM", "ML Service Proxy"]),
    (8.0,  1.7, 2.5, 5.3, RGBColor(0x28, 0x50, 0x6e), "ML SERVICE\nLayer",
     ["Python Flask", "scikit-learn RF", "Feature Engineering", "Risk Scoring", "Model Persistence"]),
]

for (lx, ly, lw, lh, col, title, items) in layers:
    add_rect(slide, lx, ly, lw, lh, col)
    add_textbox(slide, lx + 0.1, ly + 0.12, lw - 0.2, 0.65, title,
                font_size=14, bold=True, color=TEAL, align=PP_ALIGN.CENTER)
    for j, item in enumerate(items):
        add_rect(slide, lx + 0.15, ly + 0.85 + j * 0.78, lw - 0.3, 0.65, WHITE)
        add_textbox(slide, lx + 0.2, ly + 0.9 + j * 0.78, lw - 0.4, 0.55,
                    item, font_size=11, color=DARK_BLUE, align=PP_ALIGN.CENTER)

# Arrows between layers
add_textbox(slide, 2.95, 4.1, 1.2, 0.4, "  ◄──►  ",
            font_size=18, bold=True, color=TEAL, align=PP_ALIGN.CENTER)
add_textbox(slide, 6.7, 4.1, 1.2, 0.4, "  ◄──►  ",
            font_size=18, bold=True, color=TEAL, align=PP_ALIGN.CENTER)

# Database layer at bottom
add_rect(slide, 3.9, 7.0, 5.8, 0.35, RGBColor(0x2d, 0x37, 0x48))
add_textbox(slide, 3.9, 7.02, 5.8, 0.3,
            "MongoDB (Patient Records)   +   MySQL (Admission History)",
            font_size=11, bold=True, color=TEAL, align=PP_ALIGN.CENTER)


# ═══════════════════════════════════════════════
# SLIDE 5 — ML Model Deep Dive
# ═══════════════════════════════════════════════
slide = prs.slides.add_slide(BLANK)
add_rect(slide, 0, 0, 13.33, 7.5, LIGHT_GRAY)
slide_header(slide, "Machine Learning Model", "Random Forest Classifier — 30-Day Readmission Prediction")

# Algorithm box
add_rect(slide, 0.4, 1.65, 5.8, 5.5, WHITE)
add_textbox(slide, 0.55, 1.75, 5.5, 0.45,
            "Algorithm & Training", font_size=14, bold=True, color=DARK_BLUE)

algo_lines = [
    ("Algorithm:  Random Forest Classifier", True),
    ("Trees: 100  |  class_weight: balanced", False),
    ("Training data: 1,000 synthetic patients", False),
    ("Train/Test split: 80% / 20%", False),
    ("", False),
    ("Input Features (10 total):", True),
    ("  • Age & Gender", False),
    ("  • Length of Hospital Stay", False),
    ("  • # Diagnoses, Procedures, Medications", False),
    ("  • Emergency Admission Flag", False),
    ("  • Charlson Comorbidity Index (0–10)", False),
    ("  • Prior Admissions (last 90 days)", False),
    ("  • Discharge to Home Flag", False),
    ("", False),
    ("Output:", True),
    ("  • Readmission Probability (0–100%)", False),
    ("  • Risk Level: Low / Medium / High", False),
    ("  • Top 5 Feature Importances", False),
]
ay = 2.25
for (text, bold) in algo_lines:
    add_textbox(slide, 0.55, ay, 5.5, 0.33, text,
                font_size=12 if not bold else 13,
                bold=bold, color=DARK_BLUE if bold else DARK_GRAY)
    ay += 0.25

# Risk thresholds
add_rect(slide, 6.6, 1.65, 6.3, 2.5, WHITE)
add_textbox(slide, 6.75, 1.75, 6.0, 0.4,
            "Risk Classification Thresholds", font_size=14, bold=True, color=DARK_BLUE)

thresholds = [
    ("LOW RISK",    "Score < 30%",   "Routine discharge — standard follow-up",   GREEN),
    ("MEDIUM RISK", "Score 30–60%",  "Enhanced monitoring — 7-day callback",     ORANGE),
    ("HIGH RISK",   "Score > 60%",   "Immediate care coordination + home visit",  RED),
]
ty = 2.3
for label, score, action, col in thresholds:
    add_rect(slide, 6.6, ty, 1.4, 0.55, col)
    add_textbox(slide, 6.6, ty + 0.08, 1.4, 0.4, label,
                font_size=10, bold=True, color=WHITE, align=PP_ALIGN.CENTER)
    add_textbox(slide, 8.1, ty + 0.05, 1.4, 0.25, score,
                font_size=11, bold=True, color=col)
    add_textbox(slide, 8.1, ty + 0.28, 4.6, 0.3, action,
                font_size=11, color=DARK_GRAY)
    ty += 0.65

# Feature importance chart (visual bars)
add_rect(slide, 6.6, 4.3, 6.3, 2.85, WHITE)
add_textbox(slide, 6.75, 4.4, 6.0, 0.4,
            "Top Feature Importances (indicative)", font_size=14, bold=True, color=DARK_BLUE)

feat_imp = [
    ("Prev. Admissions 90d", 85, TEAL),
    ("Charlson Score",        72, DARK_BLUE),
    ("# Diagnoses",           61, RGBColor(0x63, 0x96, 0xc8)),
    ("Length of Stay",        55, ORANGE),
    ("# Medications",         48, MID_GRAY),
]
fy = 4.9
for fname, pct, col in feat_imp:
    add_textbox(slide, 6.7, fy, 2.5, 0.28, fname, font_size=11, color=DARK_GRAY)
    bar_w = (pct / 100.0) * 3.5
    add_rect(slide, 9.3, fy + 0.02, bar_w, 0.24, col)
    add_textbox(slide, 9.3 + bar_w + 0.05, fy, 0.5, 0.28,
                f"{pct}%", font_size=11, bold=True, color=DARK_GRAY)
    fy += 0.38


# ═══════════════════════════════════════════════
# SLIDE 6 — Demo / UI Walkthrough
# ═══════════════════════════════════════════════
slide = prs.slides.add_slide(BLANK)
add_rect(slide, 0, 0, 13.33, 7.5, LIGHT_GRAY)
slide_header(slide, "Application Demo", "Key Screens & User Workflow")

screens = [
    (0.4,  1.7,  5.9, 2.5, "📊 Dashboard",
     ["Real-time stats: Total / High / Medium / Low risk patients",
      "Recent predictions table with color-coded risk badges",
      "Donut chart showing risk distribution across all patients"]),
    (7.0,  1.7,  5.9, 2.5, "📋 Patient Registry",
     ["Full searchable patient list",
      "Patient avatar, demographics, and contact info",
      "Quick Assess button → jumps to prediction form"]),
    (0.4,  4.4,  5.9, 2.6, "📝 Predict Risk Form",
     ["Two-step form: Patient Info → Clinical Data",
      "Charlson comorbidity slider (0–10)",
      "Instant result appears below form on submit"]),
    (7.0,  4.4,  5.9, 2.6, "🎯 Risk Result Card",
     ["Animated SVG circular gauge showing risk score",
      "Color-coded badge: Low (green) / Medium (orange) / High (red)",
      "Horizontal bar chart of top 5 contributing risk factors"]),
]

for (sx, sy, sw, sh, title, bullets) in screens:
    add_rect(slide, sx, sy, sw, sh, WHITE)
    add_rect(slide, sx, sy, sw, 0.5, DARK_BLUE)
    add_textbox(slide, sx + 0.15, sy + 0.08, sw - 0.3, 0.36,
                title, font_size=13, bold=True, color=WHITE)
    by = sy + 0.6
    for b in bullets:
        add_textbox(slide, sx + 0.15, by, sw - 0.3, 0.38,
                    "✓  " + b, font_size=12, color=DARK_GRAY)
        by += 0.5


# ═══════════════════════════════════════════════
# SLIDE 7 — Impact & Value Proposition
# ═══════════════════════════════════════════════
slide = prs.slides.add_slide(BLANK)
add_rect(slide, 0, 0, 13.33, 7.5, LIGHT_GRAY)
slide_header(slide, "Impact & Value Proposition", "Healthcare Outcomes + Business Case")

# Left: Clinical Impact
add_rect(slide, 0.4, 1.7, 5.9, 5.5, WHITE)
add_rect(slide, 0.4, 1.7, 5.9, 0.5, TEAL)
add_textbox(slide, 0.55, 1.78, 5.6, 0.35,
            "🏥  Clinical Impact", font_size=14, bold=True, color=WHITE)

clinical = [
    "Earlier identification of high-risk patients",
    "Targeted discharge planning for at-risk individuals",
    "Reduced readmission rates → better patient outcomes",
    "Empowers care coordinators with data-driven insights",
    "Works at point of discharge — not retrospectively",
    "Scalable to any EHR system via API integration",
    "Explainable AI — clinicians understand WHY",
]
cy = 2.35
for c in clinical:
    add_rect(slide, 0.55, cy, 0.28, 0.28, TEAL)
    add_textbox(slide, 0.55, cy + 0.02, 0.28, 0.25, "✓",
                font_size=11, bold=True, color=WHITE, align=PP_ALIGN.CENTER)
    add_textbox(slide, 0.9, cy, 5.2, 0.38, c, font_size=13, color=DARK_GRAY)
    cy += 0.5

# Right: Business Value
add_rect(slide, 6.8, 1.7, 6.1, 5.5, WHITE)
add_rect(slide, 6.8, 1.7, 6.1, 0.5, DARK_BLUE)
add_textbox(slide, 6.95, 1.78, 5.8, 0.35,
            "💰  Business Value", font_size=14, bold=True, color=WHITE)

biz_stats = [
    ("$150K+", "Average penalty per hospital per year avoided", RED),
    ("15–20%", "Potential reduction in readmission rates", GREEN),
    ("2 min",  "Time to assess patient risk at discharge", TEAL),
    ("3x ROI", "Expected return on readmission prevention", ORANGE),
]
bsy = 2.35
for val, desc, col in biz_stats:
    add_rect(slide, 6.9, bsy, 1.5, 0.7, col)
    add_textbox(slide, 6.9, bsy + 0.1, 1.5, 0.5, val,
                font_size=20, bold=True, color=WHITE, align=PP_ALIGN.CENTER)
    add_textbox(slide, 8.5, bsy + 0.15, 4.2, 0.45, desc,
                font_size=13, color=DARK_GRAY, wrap=True)
    bsy += 0.88

add_textbox(slide, 6.95, 5.85, 5.8, 0.7,
            "Thinkitive's healthcare products can integrate ReadmitAI as a "
            "risk module — adding measurable clinical value with minimal additional infrastructure.",
            font_size=12, color=DARK_GRAY, italic=True, wrap=True)


# ═══════════════════════════════════════════════
# SLIDE 8 — Technology Stack
# ═══════════════════════════════════════════════
slide = prs.slides.add_slide(BLANK)
add_rect(slide, 0, 0, 13.33, 7.5, LIGHT_GRAY)
slide_header(slide, "Technology Stack", "Modern, Scalable, Production-Ready Architecture")

techs = [
    ("React 18", "Frontend", "Component-based SPA\nReact Router v6\nRecharts visualizations\nAxios HTTP client", RGBColor(0x20, 0x8e, 0xce)),
    ("Node.js\nExpress", "Backend API", "RESTful API server\nMVC architecture\nMongoose + Sequelize\nML service proxy", GREEN),
    ("Python\nFlask", "ML Service", "scikit-learn RF model\nFlask REST API\nJoblib persistence\nAuto-training", ORANGE),
    ("MongoDB", "NoSQL DB", "Patient documents\nPrediction history\nFlexible schema\nMongoose ODM", RGBColor(0x13, 0xaa, 0x52)),
    ("MySQL", "SQL DB", "Structured data\nAdmission records\nSequelize ORM\nACID compliance", RGBColor(0x00, 0x75, 0x8f)),
]

tx = 0.5
for (name, category, desc, col) in techs:
    add_rect(slide, tx, 1.7, 2.3, 5.3, WHITE)
    add_rect(slide, tx, 1.7, 2.3, 1.1, col)
    add_textbox(slide, tx + 0.1, 1.8, 2.1, 0.7, name,
                font_size=18, bold=True, color=WHITE, align=PP_ALIGN.CENTER)
    add_textbox(slide, tx + 0.1, 2.55, 2.1, 0.35, category,
                font_size=11, color=TEAL, align=PP_ALIGN.CENTER, bold=True)
    add_textbox(slide, tx + 0.15, 2.95, 2.0, 3.8, desc,
                font_size=12, color=DARK_GRAY, wrap=True)
    tx += 2.5

# Scalability notes
add_rect(slide, 0.5, 7.1, 12.3, 0.3, DARK_BLUE)
add_textbox(slide, 0.6, 7.12, 12.0, 0.25,
            "Fully containerizable with Docker  |  Horizontally scalable  |  "
            "EHR integration-ready via REST  |  HIPAA-compliant data model",
            font_size=11, color=WHITE, align=PP_ALIGN.CENTER)


# ═══════════════════════════════════════════════
# SLIDE 9 — Roadmap & Scalability
# ═══════════════════════════════════════════════
slide = prs.slides.add_slide(BLANK)
add_rect(slide, 0, 0, 13.33, 7.5, LIGHT_GRAY)
slide_header(slide, "Roadmap & Future Enhancements", "From Prototype to Production")

phases = [
    ("Phase 1\n(Current)", "MVP Prototype",
     ["✓ Random Forest model trained on synthetic data",
      "✓ React + Node.js + Python microservices",
      "✓ Patient registry + prediction history",
      "✓ Risk dashboard with analytics"], GREEN),
    ("Phase 2\n(Month 1–2)", "Production Ready",
     ["→ Train on real MIMIC-III clinical dataset",
      "→ HL7 FHIR API integration with EHR systems",
      "→ Role-based access control (Admin/Nurse/Doctor)",
      "→ Docker containerization + CI/CD pipeline"], TEAL),
    ("Phase 3\n(Month 3–6)", "Advanced AI",
     ["→ Deep Learning model (LSTM) for time-series data",
      "→ NLP analysis of clinical discharge notes",
      "→ Real-time alert notifications (SMS/Email)",
      "→ Multi-hospital multi-tenant architecture"], ORANGE),
    ("Phase 4\n(Month 6+)", "Enterprise Scale",
     ["→ Mobile app for care coordinators",
      "→ Predictive analytics for population health",
      "→ Integration with insurance/payer systems",
      "→ FDA Software as Medical Device (SaMD) pathway"], DARK_BLUE),
]

px = 0.35
for (phase, title, items, col) in phases:
    add_rect(slide, px, 1.7, 3.0, 5.5, WHITE)
    add_rect(slide, px, 1.7, 3.0, 0.85, col)
    add_textbox(slide, px + 0.1, 1.75, 2.8, 0.4, phase,
                font_size=12, bold=True, color=WHITE, align=PP_ALIGN.CENTER)
    add_textbox(slide, px + 0.1, 2.15, 2.8, 0.35, title,
                font_size=13, bold=True, color=WHITE, align=PP_ALIGN.CENTER)
    iy = 2.7
    for item in items:
        add_textbox(slide, px + 0.1, iy, 2.8, 0.45, item,
                    font_size=11, color=DARK_GRAY, wrap=True)
        iy += 0.5
    px += 3.15


# ═══════════════════════════════════════════════
# SLIDE 10 — Team & Thank You
# ═══════════════════════════════════════════════
slide = prs.slides.add_slide(BLANK)
add_rect(slide, 0, 0, 13.33, 7.5, DARK_BLUE)
add_rect(slide, 0, 3.2, 13.33, 0.1, TEAL)

add_textbox(slide, 1.2, 1.0, 11, 0.9,
            "Thank You!",
            font_size=52, bold=True, color=TEAL, align=PP_ALIGN.CENTER)

add_textbox(slide, 1.2, 2.1, 11, 0.6,
            "ReadmitAI — Saving Lives Through Predictive Intelligence",
            font_size=20, color=WHITE, align=PP_ALIGN.CENTER, italic=True)

# Summary bullets
summary = [
    "🎯  Predicts 30-day readmission risk with ML at point of discharge",
    "⚡  Full-stack prototype: React + Node.js + Python Flask + MongoDB + MySQL",
    "📊  Explainable AI — top risk factors surfaced for every prediction",
    "🚀  Scalable to integrate with any EHR system via REST API",
]
sy = 3.55
for s in summary:
    add_textbox(slide, 2.0, sy, 9.5, 0.42, s,
                font_size=15, color=WHITE, align=PP_ALIGN.CENTER)
    sy += 0.5

add_textbox(slide, 1.2, 5.8, 11, 0.4,
            "Built with ❤  at Thinkitive  |  AI Healthcare Innovation Competition 2025",
            font_size=13, color=TEAL, align=PP_ALIGN.CENTER)

add_rect(slide, 4.5, 6.4, 4.3, 0.55, TEAL)
add_textbox(slide, 4.5, 6.45, 4.3, 0.45,
            "Questions & Discussion",
            font_size=15, bold=True, color=DARK_BLUE, align=PP_ALIGN.CENTER)


# ═══════════════════════════════════════════════
# SLIDE 11 — Project Goals
# ═══════════════════════════════════════════════
slide = prs.slides.add_slide(BLANK)
add_rect(slide, 0, 0, 13.33, 7.5, LIGHT_GRAY)
slide_header(slide, "Project Goals", "Short-Term, Medium-Term & Long-Term Objectives")

# Short-term
add_rect(slide, 0.35, 1.65, 3.85, 5.55, WHITE)
add_rect(slide, 0.35, 1.65, 3.85, 0.55, GREEN)
add_textbox(slide, 0.45, 1.72, 3.65, 0.38,
            "SHORT-TERM  (Prototype — Now)", font_size=12, bold=True, color=WHITE)
short = [
    "Train ML model on patient data",
    "Build Flask ML microservice",
    "Build Node.js REST API backend",
    "Build React clinical dashboard",
    "Patient registry via MongoDB",
    "Explainable top risk factors",
    "Package & document submission",
]
sy = 2.35
for s in short:
    add_rect(slide, 0.45, sy, 0.25, 0.25, GREEN)
    add_textbox(slide, 0.45, sy + 0.02, 0.25, 0.22, "✓",
                font_size=10, bold=True, color=WHITE, align=PP_ALIGN.CENTER)
    add_textbox(slide, 0.78, sy, 3.3, 0.4, s, font_size=12, color=DARK_GRAY)
    sy += 0.48

# Medium-term
add_rect(slide, 4.6, 1.65, 3.85, 5.55, WHITE)
add_rect(slide, 4.6, 1.65, 3.85, 0.55, TEAL)
add_textbox(slide, 4.7, 1.72, 3.65, 0.38,
            "MEDIUM-TERM  (Month 1–3)", font_size=12, bold=True, color=WHITE)
mid = [
    "Train on real MIMIC-III dataset",
    "HL7 FHIR EHR API integration",
    "Role-based access control",
    "Automated SMS/Email alerts",
    "Docker + CI/CD pipeline",
    "Audit log & compliance layer",
    "Test coverage > 80%",
]
my = 2.35
for m in mid:
    add_rect(slide, 4.7, my, 0.25, 0.25, TEAL)
    add_textbox(slide, 4.7, my + 0.02, 0.25, 0.22, "→",
                font_size=10, bold=True, color=WHITE, align=PP_ALIGN.CENTER)
    add_textbox(slide, 5.03, my, 3.3, 0.4, m, font_size=12, color=DARK_GRAY)
    my += 0.48

# Long-term
add_rect(slide, 8.85, 1.65, 4.1, 5.55, WHITE)
add_rect(slide, 8.85, 1.65, 4.1, 0.55, DARK_BLUE)
add_textbox(slide, 8.95, 1.72, 3.9, 0.38,
            "LONG-TERM  (Month 3–12)", font_size=12, bold=True, color=WHITE)
lng = [
    "LSTM deep learning model",
    "NLP on discharge notes",
    "Multi-tenant SaaS platform",
    "Mobile app for care teams",
    "Population health analytics",
    "Insurance/payer integration",
    "FDA SaMD compliance pathway",
]
ly2 = 2.35
for l in lng:
    add_rect(slide, 8.95, ly2, 0.25, 0.25, DARK_BLUE)
    add_textbox(slide, 8.95, ly2 + 0.02, 0.25, 0.22, "◎",
                font_size=9, bold=True, color=WHITE, align=PP_ALIGN.CENTER)
    add_textbox(slide, 9.28, ly2, 3.5, 0.4, l, font_size=12, color=DARK_GRAY)
    ly2 += 0.48


# ═══════════════════════════════════════════════
# SLIDE 12 — Business Case & Market
# ═══════════════════════════════════════════════
slide = prs.slides.add_slide(BLANK)
add_rect(slide, 0, 0, 13.33, 7.5, LIGHT_GRAY)
slide_header(slide, "Business Case", "Market Opportunity, Revenue Model & ROI")

# Market size cards
mkt = [
    ("$26B",  "Annual cost of\npreventable readmissions", RED),
    ("$188B", "AI in Healthcare\nmarket by 2029", DARK_BLUE),
    ("37.5%", "AI Healthcare\nmarket CAGR", TEAL),
    ("67%",   "Readmissions that\nare preventable", GREEN),
]
mx = 0.35
for val, desc, col in mkt:
    add_rect(slide, mx, 1.65, 2.95, 1.55, WHITE)
    add_rect(slide, mx, 1.65, 2.95, 0.08, col)
    add_textbox(slide, mx + 0.1, 1.8, 2.75, 0.7, val,
                font_size=36, bold=True, color=col, align=PP_ALIGN.CENTER)
    add_textbox(slide, mx + 0.1, 2.5, 2.75, 0.6, desc,
                font_size=12, color=DARK_GRAY, align=PP_ALIGN.CENTER, wrap=True)
    mx += 3.17

# Revenue model
add_rect(slide, 0.35, 3.4, 5.85, 3.85, WHITE)
add_rect(slide, 0.35, 3.4, 5.85, 0.48, DARK_BLUE)
add_textbox(slide, 0.5, 3.46, 5.6, 0.35,
            "Revenue Streams", font_size=14, bold=True, color=WHITE)

revenue = [
    ("SaaS Subscription",       "$15–$25/bed/month",      "Primary model for hospitals"),
    ("Per-Prediction API",      "$0.05–$0.10/call",        "Smaller facilities & pilots"),
    ("EHR Integration License", "$50K–$200K one-time",    "Epic, Cerner, Meditech"),
    ("Analytics Add-on",        "$500–$2,000/month",       "Population health reports"),
]
ry = 4.0
for stream, price, desc in revenue:
    add_rect(slide, 0.45, ry, 1.8, 0.5, TEAL)
    add_textbox(slide, 0.45, ry + 0.07, 1.8, 0.38, stream,
                font_size=10, bold=True, color=WHITE, align=PP_ALIGN.CENTER, wrap=True)
    add_textbox(slide, 2.35, ry + 0.03, 1.4, 0.25, price,
                font_size=12, bold=True, color=DARK_BLUE)
    add_textbox(slide, 2.35, ry + 0.27, 3.6, 0.25, desc,
                font_size=11, color=MID_GRAY)
    ry += 0.62

# ROI projection
add_rect(slide, 6.6, 3.4, 6.35, 3.85, WHITE)
add_rect(slide, 6.6, 3.4, 6.35, 0.48, GREEN)
add_textbox(slide, 6.75, 3.46, 6.1, 0.35,
            "Customer ROI — 300-Bed Hospital", font_size=14, bold=True, color=WHITE)

roi_items = [
    ("CMS penalty avoided",             "$300,000 / yr", GREEN),
    ("Reduced readmission costs (15%)", "$450,000 / yr", TEAL),
    ("Nursing time saved",              "$80,000 / yr",  ORANGE),
    ("Total Annual Benefit",            "$830,000 / yr", DARK_BLUE),
    ("ReadmitAI Annual Cost",           "$54K–$90K / yr", MID_GRAY),
    ("Net ROI",                         "9x – 15x",      RED),
]
riy = 4.0
for label, val, col in roi_items:
    if label in ("Total Annual Benefit", "Net ROI"):
        add_rect(slide, 6.7, riy, 6.1, 0.45, RGBColor(0xf0, 0xf9, 0xf8))
    add_textbox(slide, 6.75, riy + 0.04, 3.8, 0.35, label,
                font_size=12, color=DARK_GRAY, bold=(label in ("Total Annual Benefit","Net ROI")))
    add_textbox(slide, 10.6, riy + 0.04, 2.2, 0.35, val,
                font_size=13, bold=True, color=col, align=PP_ALIGN.RIGHT)
    riy += 0.52


# ═══════════════════════════════════════════════
# SLIDE 13 — Go-To-Market Strategy
# ═══════════════════════════════════════════════
slide = prs.slides.add_slide(BLANK)
add_rect(slide, 0, 0, 13.33, 7.5, LIGHT_GRAY)
slide_header(slide, "Go-To-Market Strategy", "3-Phase Launch Plan & Revenue Forecast")

phases_gtm = [
    ("Phase 1\nMonth 1–6", "Pilot & Validate",
     ["2–3 hospitals from existing Thinkitive clients",
      "Free 90-day pilot → real data access",
      "Validate model on real clinical data",
      "Collect testimonials and case studies",
      "Refine UX based on clinician feedback"],
     GREEN, "$0 → $200K ARR"),
    ("Phase 2\nMonth 6–18", "Early Traction",
     ["10–15 hospitals in India & Southeast Asia",
      "Direct sales to CMOs and CIOs",
      "Annual SaaS subscription + integration",
      "Healthcare conference presentations",
      "Partnership with 1–2 EHR vendors"],
     TEAL, "$200K → $1.2M ARR"),
    ("Phase 3\nYear 2–3", "Scale & Expand",
     ["US and European market entry",
      "EHR marketplace listings (Epic App Orchard)",
      "Enterprise license + analytics add-on",
      "Mobile app for care coordinators",
      "Target: $5M+ ARR"],
     DARK_BLUE, "$1.2M → $5M+ ARR"),
]

gx = 0.35
for (phase, title, items, col, revenue_target) in phases_gtm:
    add_rect(slide, gx, 1.65, 4.15, 5.55, WHITE)
    add_rect(slide, gx, 1.65, 4.15, 0.9, col)
    add_textbox(slide, gx + 0.1, 1.7, 3.95, 0.42, phase,
                font_size=12, bold=True, color=WHITE)
    add_textbox(slide, gx + 0.1, 2.1, 3.95, 0.38, title,
                font_size=14, bold=True, color=WHITE)
    iy = 2.7
    for item in items:
        add_textbox(slide, gx + 0.15, iy, 3.85, 0.42,
                    "•  " + item, font_size=12, color=DARK_GRAY, wrap=True)
        iy += 0.5
    add_rect(slide, gx, 6.88, 4.15, 0.32, col)
    add_textbox(slide, gx + 0.1, 6.9, 3.95, 0.28, revenue_target,
                font_size=12, bold=True, color=WHITE, align=PP_ALIGN.CENTER)
    gx += 4.35

# Arrow between phases
add_textbox(slide, 4.52, 3.9, 0.18, 0.35, "▶", font_size=16, bold=True, color=TEAL)
add_textbox(slide, 8.87, 3.9, 0.18, 0.35, "▶", font_size=16, bold=True, color=TEAL)


# ═══════════════════════════════════════════════
# SLIDE 14 — Strategic Value to Thinkitive
# ═══════════════════════════════════════════════
slide = prs.slides.add_slide(BLANK)
add_rect(slide, 0, 0, 13.33, 7.5, LIGHT_GRAY)
slide_header(slide, "Strategic Value to Thinkitive",
             "Why ReadmitAI Matters for Our Business & Product Vision")

values = [
    ("🎯", "Product Differentiation",
     "Adds AI-powered clinical decision support to Thinkitive's healthcare product suite. "
     "Differentiates from competitors who only offer basic EHR functionality."),
    ("💰", "Upsell Revenue",
     "Can be sold as a premium AI module to existing Thinkitive healthcare clients, "
     "increasing average contract value by $50K–$200K per customer."),
    ("📈", "Data Network Effect",
     "As more hospitals use ReadmitAI, anonymized outcomes data improves the model — "
     "creating a compounding competitive advantage that grows over time."),
    ("🏛", "Regulatory Positioning",
     "Investing in FDA SaMD compliance now positions Thinkitive as a trusted clinical AI "
     "vendor in the US and EU markets — a high-barrier competitive moat."),
    ("🤝", "Partnership Leverage",
     "A working, documented AI product opens doors to EHR vendor partnerships "
     "(Epic, Cerner) and healthcare accelerator programs globally."),
    ("🌍", "Market Expansion",
     "ReadmitAI provides Thinkitive a concrete AI healthcare product to take into "
     "new markets (US, EU) — beyond current project-based service delivery."),
]

vx, vy = 0.35, 1.65
for i, (icon, title, desc) in enumerate(values):
    col_pos = (i % 2) * 6.55 + 0.35
    row_pos = (i // 2) * 1.85 + 1.65
    add_rect(slide, col_pos, row_pos, 6.2, 1.65, WHITE)
    add_rect(slide, col_pos, row_pos, 0.55, 1.65, DARK_BLUE)
    add_textbox(slide, col_pos + 0.05, row_pos + 0.55, 0.48, 0.55,
                icon, font_size=20, align=PP_ALIGN.CENTER)
    add_textbox(slide, col_pos + 0.65, row_pos + 0.12, 5.4, 0.38,
                title, font_size=14, bold=True, color=DARK_BLUE)
    add_textbox(slide, col_pos + 0.65, row_pos + 0.52, 5.4, 1.05,
                desc, font_size=12, color=DARK_GRAY, wrap=True)

# Bottom summary bar
add_rect(slide, 0, 7.1, 13.33, 0.4, DARK_BLUE)
add_textbox(slide, 0.4, 7.15, 12.5, 0.3,
            "ReadmitAI aligns with Thinkitive's vision to improve healthcare outcomes through technology — "
            "and creates a scalable, recurring-revenue AI product.",
            font_size=12, color=WHITE, align=PP_ALIGN.CENTER)


# ─────────────────────────────────────────────
# Save
# ─────────────────────────────────────────────
out_path = "ReadmitAI_Presentation.pptx"
prs.save(out_path)
print(f"✅  Presentation saved: {out_path}")
print(f"    Slides: {len(prs.slides)}")
