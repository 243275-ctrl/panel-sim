#!/usr/bin/env python3
"""Realistic component samples — one+ hero per library category (style approval)."""
import os, pathlib
OUT = pathlib.Path(__file__).parent / "samples"
OUT.mkdir(exist_ok=True)

DEFS = """
<defs>
  <linearGradient id="metal" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#f4f6f8"/><stop offset=".4" stop-color="#c2c9d0"/>
    <stop offset=".6" stop-color="#949ca4"/><stop offset="1" stop-color="#5d656d"/></linearGradient>
  <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#ffe9a3"/><stop offset=".45" stop-color="#e6b93f"/>
    <stop offset="1" stop-color="#9c7719"/></linearGradient>
  <linearGradient id="cu" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#f0b27a"/><stop offset=".5" stop-color="#c9752f"/>
    <stop offset="1" stop-color="#8a4a1c"/></linearGradient>
  <linearGradient id="grey" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#eef0f3"/><stop offset=".5" stop-color="#c9ced4"/>
    <stop offset="1" stop-color="#9aa1a9"/></linearGradient>
  <linearGradient id="dark" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#454b53"/><stop offset=".25" stop-color="#2a2e34"/>
    <stop offset="1" stop-color="#14161a"/></linearGradient>
  <linearGradient id="white" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#eceef1"/>
    <stop offset="1" stop-color="#c6cbd1"/></linearGradient>
  <radialGradient id="lensG" cx=".38" cy=".32" r=".75">
    <stop offset="0" stop-color="#9dffcf"/><stop offset=".3" stop-color="#2fd08a"/>
    <stop offset=".75" stop-color="#12a05f"/><stop offset="1" stop-color="#0a6c40"/></radialGradient>
  <radialGradient id="lensR" cx=".38" cy=".32" r=".75">
    <stop offset="0" stop-color="#ff9d9d"/><stop offset=".3" stop-color="#ff5252"/>
    <stop offset=".75" stop-color="#d61f1f"/><stop offset="1" stop-color="#8e0d0d"/></radialGradient>
  <filter id="sh" x="-30%" y="-30%" width="160%" height="180%"><feGaussianBlur stdDeviation="6"/></filter>
  <filter id="sh2" x="-30%" y="-30%" width="160%" height="180%"><feGaussianBlur stdDeviation="3"/></filter>
  <filter id="glow" x="-70%" y="-70%" width="240%" height="240%">
    <feGaussianBlur stdDeviation="10" result="b"/>
    <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
</defs>"""

def svg(w, h, body, name):
    doc = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">{DEFS}{body}</svg>'
    (OUT / f"{name}.svg").write_text(doc)

def shadow(cx, cy, rx, ry=9, op=.32):
    return f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="#000" opacity="{op}" filter="url(#sh)"/>'

# ---------- POWER ----------
def battery9v():
    return svg(240, 180, shadow(120,158,66) + """
<rect x="62" y="44" width="116" height="112" rx="10" fill="url(#dark)"/>
<rect x="66" y="48" width="108" height="26" rx="8" fill="#585f68" opacity=".5"/>
<rect x="74" y="92" width="92" height="44" rx="6" fill="#e8b23a"/>
<rect x="74" y="92" width="92" height="44" rx="6" fill="none" stroke="#8a6414" stroke-width="2"/>
<text x="120" y="119" text-anchor="middle" font-family="Arial" font-size="22" font-weight="bold" fill="#14161a">9V</text>
<circle cx="98" cy="40" r="10" fill="url(#metal)"/><circle cx="98" cy="40" r="5" fill="#8d959d"/>
<rect x="128" y="28" width="14" height="16" rx="4" fill="url(#metal)"/>
<rect x="152" y="32" width="12" height="12" rx="5" fill="url(#metal)"/>
<rect x="62" y="44" width="116" height="8" rx="4" fill="#fff" opacity=".14"/>""", "battery-9v")

def transformer():
    return svg(280, 180, shadow(140,156,100) + """
<rect x="48" y="52" width="184" height="88" rx="8" fill="url(#grey)"/>
<rect x="58" y="44" width="46" height="104" rx="5" fill="#3d434b"/>
<rect x="176" y="44" width="46" height="104" rx="5" fill="#3d434b"/>
<rect x="104" y="60" width="72" height="72" rx="6" fill="url(#cu)"/>
<g fill="#b5652a"><rect x="104" y="64" width="72" height="5"/><rect x="104" y="76" width="72" height="5"/>
<rect x="104" y="88" width="72" height="5"/><rect x="104" y="100" width="72" height="5"/>
<rect x="104" y="112" width="72" height="5"/><rect x="104" y="124" width="72" height="5"/></g>
<rect x="104" y="60" width="72" height="72" rx="6" fill="none" stroke="#7c4218" stroke-width="2"/>
<rect x="58" y="44" width="46" height="14" rx="4" fill="#6a7078" opacity=".6"/>
<rect x="176" y="44" width="46" height="14" rx="4" fill="#6a7078" opacity=".6"/>
<circle cx="66" cy="140" r="7" fill="url(#metal)"/><circle cx="96" cy="140" r="7" fill="url(#metal)"/>
<circle cx="184" cy="140" r="7" fill="url(#metal)"/><circle cx="214" cy="140" r="7" fill="url(#metal)"/>""", "transformer-1p")

# ---------- CONTROLS ----------
def estop():
    return svg(220, 190, shadow(110,166,72) + """
<rect x="42" y="58" width="136" height="104" rx="10" fill="#e8b21f"/>
<rect x="42" y="58" width="136" height="18" rx="9" fill="#ffd75e" opacity=".7"/>
<rect x="54" y="74" width="112" height="76" rx="8" fill="#c98f10" opacity=".55"/>
<ellipse cx="110" cy="74" rx="62" ry="24" fill="#8d959d"/>
<ellipse cx="110" cy="70" rx="62" ry="24" fill="url(#metal)"/>
<ellipse cx="110" cy="56" rx="52" ry="34" fill="url(#lensR)"/>
<ellipse cx="94" cy="44" rx="18" ry="10" fill="#fff" opacity=".7"/>
<ellipse cx="110" cy="56" rx="52" ry="34" fill="none" stroke="#7e0a0a" stroke-width="3"/>
<text x="110" y="146" text-anchor="middle" font-family="Arial" font-size="15" font-weight="bold" fill="#5a3d06">STOP</text>""", "estop")

def selector():
    return svg(220, 190, shadow(110,166,72) + """
<rect x="46" y="52" width="128" height="110" rx="10" fill="url(#grey)"/>
<rect x="52" y="58" width="116" height="20" rx="8" fill="#fff" opacity=".7"/>
<circle cx="110" cy="112" r="44" fill="#3a4048"/>
<circle cx="110" cy="112" r="44" fill="none" stroke="#17191d" stroke-width="4"/>
<circle cx="110" cy="112" r="34" fill="url(#dark)"/>
<rect x="104" y="76" width="12" height="40" rx="6" fill="url(#metal)"/>
<circle cx="110" cy="112" r="8" fill="#c2c9d0"/>
<path d="M64 74 h20" stroke="#17191d" stroke-width="4" stroke-linecap="round"/>
<path d="M136 74 h20" stroke="#17191d" stroke-width="4" stroke-linecap="round"/>
<path d="M110 58 v-8" stroke="#17191d" stroke-width="4" stroke-linecap="round"/>
<text x="110" y="152" text-anchor="middle" font-family="Arial" font-size="12" fill="#3a4048">OFF · ON</text>""", "selector")

# ---------- INDICATORS ----------
def pilot_lamp():
    return svg(220, 170, shadow(110,148,64) + """
<rect x="52" y="86" width="116" height="56" rx="8" fill="url(#grey)"/>
<rect x="52" y="86" width="116" height="14" rx="7" fill="#fff" opacity=".65"/>
<ellipse cx="110" cy="86" rx="56" ry="18" fill="#8d959d"/>
<ellipse cx="110" cy="82" rx="56" ry="18" fill="url(#metal)"/>
<path d="M56 82 a54 46 0 0 1 108 0 z" fill="url(#lensG)"/>
<ellipse cx="94" cy="58" rx="16" ry="12" fill="#fff" opacity=".75" transform="rotate(-20 94 58)"/>
<path d="M56 82 a54 46 0 0 1 108 0" fill="none" stroke="#0a5c36" stroke-width="3"/>
<circle cx="76" cy="122" r="5" fill="#6a7078"/><circle cx="144" cy="122" r="5" fill="#6a7078"/>""", "lamp")

def seg7():
    return svg(240, 190, shadow(120,166,74) + """
<rect x="52" y="34" width="136" height="122" rx="8" fill="url(#dark)"/>
<rect x="56" y="38" width="128" height="20" rx="6" fill="#4a515a" opacity=".5"/>
<g fill="#3a1518"><rect x="76" y="52" width="88" height="14" rx="7"/>
<rect x="148" y="66" width="14" height="38" rx="7"/><rect x="148" y="110" width="14" height="34" rx="7"/>
<rect x="76" y="140" width="88" height="12" rx="6"/><rect x="72" y="110" width="14" height="34" rx="7"/>
<rect x="72" y="66" width="14" height="38" rx="7"/><rect x="104" y="96" width="32" height="12" rx="6"/>
<circle cx="166" cy="146" r="7"/></g>
<g fill="#ff3b30" filter="url(#glow)">
<rect x="76" y="52" width="88" height="14" rx="7"/>
<rect x="148" y="66" width="14" height="38" rx="7"/><rect x="72" y="110" width="14" height="34" rx="7"/>
<rect x="76" y="140" width="88" height="12" rx="6"/><rect x="104" y="96" width="32" height="12" rx="6"/>
<circle cx="166" cy="146" r="7"/></g>
<g fill="url(#metal)"><rect x="62" y="156" width="10" height="14" rx="3"/><rect x="82" y="156" width="10" height="14" rx="3"/>
<rect x="102" y="156" width="10" height="14" rx="3"/><rect x="122" y="156" width="10" height="14" rx="3"/>
<rect x="142" y="156" width="10" height="14" rx="3"/><rect x="162" y="156" width="10" height="14" rx="3"/></g>""", "seg7")

# ---------- SWITCHING ----------
def contactor():
    return svg(280, 200, shadow(140,178,96) + """
<rect x="52" y="34" width="176" height="138" rx="9" fill="url(#grey)"/>
<rect x="52" y="34" width="176" height="24" rx="9" fill="#fff" opacity=".75"/>
<rect x="66" y="66" width="148" height="52" rx="7" fill="#2f5bea"/>
<rect x="66" y="66" width="148" height="52" rx="7" fill="none" stroke="#1d3fae" stroke-width="2"/>
<text x="140" y="90" text-anchor="middle" font-family="Arial" font-size="16" font-weight="bold" fill="#fff">CONTACTOR</text>
<text x="140" y="110" text-anchor="middle" font-family="Arial" font-size="12" fill="#cdd8ff">24 V · 9 A</text>
<g fill="url(#metal)"><rect x="64" y="130" width="26" height="20" rx="4"/><rect x="100" y="130" width="26" height="20" rx="4"/>
<rect x="136" y="130" width="26" height="20" rx="4"/><rect x="172" y="130" width="26" height="20" rx="4"/></g>
<g fill="#6a7078"><circle cx="77" cy="140" r="5"/><circle cx="113" cy="140" r="5"/>
<circle cx="149" cy="140" r="5"/><circle cx="185" cy="140" r="5"/></g>
<rect x="52" y="34" width="176" height="8" rx="4" fill="#fff" opacity=".5"/>""", "contactor")

def relay():
    return svg(240, 190, shadow(120,168,74) + """
<rect x="58" y="34" width="124" height="122" rx="8" fill="#dfeaf2" opacity=".55"/>
<rect x="58" y="34" width="124" height="122" rx="8" fill="none" stroke="#9fb4c4" stroke-width="3"/>
<rect x="70" y="48" width="52" height="70" rx="6" fill="url(#cu)"/>
<g fill="#a05f26"><rect x="70" y="54" width="52" height="4"/><rect x="70" y="64" width="52" height="4"/>
<rect x="70" y="74" width="52" height="4"/><rect x="70" y="84" width="52" height="4"/>
<rect x="70" y="94" width="52" height="4"/><rect x="70" y="104" width="52" height="4"/></g>
<rect x="132" y="52" width="38" height="30" rx="4" fill="#c9ced4" stroke="#8d959d" stroke-width="2"/>
<rect x="136" y="56" width="30" height="8" rx="2" fill="#3a4048"/>
<path d="M136 96 h30 M151 96 v20 M136 116 h30" stroke="#5d656d" stroke-width="3" fill="none"/>
<rect x="70" y="126" width="100" height="18" rx="4" fill="#2f5bea"/>
<text x="120" y="139" text-anchor="middle" font-family="Arial" font-size="11" font-weight="bold" fill="#fff">RELAY 24V</text>
<g fill="url(#metal)"><rect x="70" y="156" width="14" height="16" rx="3"/><rect x="96" y="156" width="14" height="16" rx="3"/>
<rect x="122" y="156" width="14" height="16" rx="3"/><rect x="148" y="156" width="14" height="16" rx="3"/></g>""", "relay")

# ---------- PROTECTION ----------
def breaker():
    return svg(200, 200, shadow(100,180,60) + """
<rect x="54" y="28" width="92" height="150" rx="9" fill="url(#white)"/>
<rect x="54" y="28" width="92" height="22" rx="9" fill="#fff"/>
<rect x="62" y="34" width="76" height="10" rx="4" fill="#dfe3e8"/>
<rect x="76" y="62" width="48" height="58" rx="7" fill="#23272c"/>
<rect x="84" y="70" width="32" height="34" rx="5" fill="#e8b21f"/>
<rect x="84" y="70" width="32" height="14" rx="5" fill="#ffd75e"/>
<text x="100" y="140" text-anchor="middle" font-family="Arial" font-size="14" font-weight="bold" fill="#23272c">C16</text>
<text x="100" y="158" text-anchor="middle" font-family="Arial" font-size="11" fill="#5d656d">6kA</text>
<circle cx="74" cy="170" r="6" fill="#8d959d"/><circle cx="126" cy="170" r="6" fill="#8d959d"/>
<rect x="54" y="28" width="92" height="7" rx="3" fill="#fff" opacity=".8"/>""", "breaker-1p")

def fuse():
    return svg(300, 130, shadow(150,106,96,7) + """
<rect x="76" y="46" width="148" height="44" rx="16" fill="#eef4f7" opacity=".85"/>
<rect x="76" y="46" width="148" height="44" rx="16" fill="none" stroke="#c2cbd2" stroke-width="2"/>
<rect x="76" y="46" width="148" height="14" rx="7" fill="#fff" opacity=".8"/>
<rect x="40" y="48" width="44" height="40" rx="8" fill="url(#metal)"/>
<rect x="216" y="48" width="44" height="40" rx="8" fill="url(#metal)"/>
<rect x="44" y="52" width="36" height="8" rx="4" fill="#fff" opacity=".6"/>
<path d="M96 68 h108" stroke="#8d959d" stroke-width="2.5" fill="none"/>
<path d="M140 68 l8 -10 l10 20 l8 -10" stroke="#5d656d" stroke-width="2.5" fill="none"/>
<text x="150" y="90" text-anchor="middle" font-family="Arial" font-size="12" fill="#5d656d">6.3A 250V</text>""", "fuse")

# ---------- PASSIVES ----------
def cap_polar():
    return svg(200, 200, shadow(100,182,56) + """
<rect x="66" y="38" width="68" height="16" rx="4" fill="url(#metal)"/>
<rect x="74" y="54" width="52" height="112" rx="8" fill="#1f4fa8"/>
<rect x="74" y="54" width="52" height="112" rx="8" fill="url(#metal)" opacity=".18"/>
<rect x="78" y="58" width="14" height="104" rx="6" fill="#fff" opacity=".25"/>
<rect x="74" y="54" width="52" height="12" rx="6" fill="#3a6fd8"/>
<rect x="94" y="70" width="8" height="60" rx="3" fill="#e8eef8" opacity=".9"/>
<path d="M90 138 h16 M98 130 v16" stroke="#e8eef8" stroke-width="4"/>
<text x="100" y="104" text-anchor="middle" font-family="Arial" font-size="11" font-weight="bold" fill="#dbe7ff" transform="rotate(-90 100 104)">470µF 25V</text>
<rect x="86" y="166" width="6" height="16" rx="3" fill="url(#metal)"/>
<rect x="108" y="166" width="6" height="16" rx="3" fill="url(#metal)"/>""", "cap-polar")

def potentiometer():
    return svg(240, 180, shadow(120,158,72) + """
<rect x="64" y="52" width="96" height="76" rx="10" fill="url(#grey)"/>
<rect x="64" y="52" width="96" height="16" rx="8" fill="#fff" opacity=".7"/>
<circle cx="112" cy="90" r="34" fill="#2a2e34"/>
<circle cx="112" cy="90" r="34" fill="none" stroke="#14161a" stroke-width="3"/>
<circle cx="112" cy="90" r="24" fill="url(#dark)"/>
<rect x="107" y="66" width="10" height="26" rx="5" fill="#c2c9d0"/>
<rect x="158" y="66" width="54" height="24" rx="6" fill="url(#metal)"/>
<rect x="158" y="66" width="54" height="8" rx="4" fill="#fff" opacity=".6"/>
<g fill="url(#gold)"><rect x="76" y="128" width="9" height="26" rx="3"/><rect x="107" y="128" width="9" height="26" rx="3"/>
<rect x="138" y="128" width="9" height="26" rx="3"/></g>
<text x="112" y="146" text-anchor="middle" font-family="Arial" font-size="10" fill="#3a4048">10kΩ</text>""", "potentiometer")

# ---------- SENSORS ----------
def pir():
    return svg(240, 190, shadow(120,168,76) + """
<rect x="54" y="112" width="132" height="48" rx="10" fill="url(#white)"/>
<rect x="54" y="112" width="132" height="14" rx="7" fill="#fff"/>
<ellipse cx="120" cy="112" rx="62" ry="20" fill="#dfe3e8"/>
<ellipse cx="120" cy="108" rx="62" ry="20" fill="#f2f4f6"/>
<path d="M60 108 a60 62 0 0 1 120 0 z" fill="#f4f6f8"/>
<g stroke="#c9ced4" stroke-width="2" fill="none">
<path d="M70 96 q50 -34 100 0"/><path d="M74 84 q46 -30 92 0"/><path d="M82 72 q38 -24 76 0"/>
<path d="M64 108 q56 -46 112 0"/></g>
<ellipse cx="120" cy="70" rx="26" ry="16" fill="#fff" opacity=".65"/>
<circle cx="76" cy="140" r="5" fill="#8d959d"/><circle cx="164" cy="140" r="5" fill="#8d959d"/>
<rect x="106" y="160" width="8" height="14" rx="3" fill="url(#metal)"/>
<rect x="126" y="160" width="8" height="14" rx="3" fill="url(#metal)"/>""", "pir")

def ultrasonic():
    return svg(280, 170, shadow(140,150,92) + """
<rect x="44" y="38" width="192" height="96" rx="10" fill="#1f6fb8"/>
<rect x="44" y="38" width="192" height="18" rx="9" fill="#3f8fd8" opacity=".8"/>
<rect x="52" y="120" width="176" height="10" rx="5" fill="#15508a"/>
<circle cx="96" cy="86" r="34" fill="url(#metal)"/>
<circle cx="96" cy="86" r="28" fill="#3a4048"/>
<circle cx="96" cy="86" r="28" fill="none" stroke="#17191d" stroke-width="3"/>
<g fill="#5d656d"><circle cx="96" cy="70" r="3"/><circle cx="84" cy="78" r="3"/><circle cx="108" cy="78" r="3"/>
<circle cx="88" cy="94" r="3"/><circle cx="104" cy="94" r="3"/><circle cx="96" cy="102" r="3"/></g>
<circle cx="184" cy="86" r="34" fill="url(#metal)"/>
<circle cx="184" cy="86" r="28" fill="#3a4048"/>
<circle cx="184" cy="86" r="28" fill="none" stroke="#17191d" stroke-width="3"/>
<g fill="#5d656d"><circle cx="184" cy="70" r="3"/><circle cx="172" cy="78" r="3"/><circle cx="196" cy="78" r="3"/>
<circle cx="176" cy="94" r="3"/><circle cx="192" cy="94" r="3"/><circle cx="184" cy="102" r="3"/></g>
<g fill="url(#gold)"><rect x="60" y="134" width="9" height="18" rx="3"/><rect x="78" y="134" width="9" height="18" rx="3"/>
<rect x="96" y="134" width="9" height="18" rx="3"/><rect x="114" y="134" width="9" height="18" rx="3"/></g>""", "ultrasonic")

# ---------- MOTORS ----------
def motor_dc():
    return svg(300, 160, shadow(150,138,100) + """
<rect x="72" y="46" width="150" height="76" rx="14" fill="url(#grey)"/>
<rect x="72" y="46" width="150" height="18" rx="9" fill="#fff" opacity=".7"/>
<rect x="222" y="58" width="16" height="52" rx="6" fill="#3a4048"/>
<rect x="238" y="74" width="44" height="18" rx="6" fill="url(#metal)"/>
<rect x="276" y="78" width="14" height="10" rx="4" fill="#8d959d"/>
<rect x="72" y="60" width="150" height="48" rx="10" fill="url(#metal)" opacity=".22"/>
<rect x="84" y="86" width="60" height="16" rx="4" fill="#2f5bea"/>
<text x="114" y="98" text-anchor="middle" font-family="Arial" font-size="10" font-weight="bold" fill="#fff">DC12V</text>
<rect x="58" y="60" width="18" height="48" rx="6" fill="#3a4048"/>
<circle cx="66" cy="74" r="5" fill="url(#metal)"/><circle cx="66" cy="94" r="5" fill="url(#metal)"/>
<g fill="#6a7078"><rect x="96" y="122" width="30" height="12" rx="4"/><rect x="170" y="122" width="30" height="12" rx="4"/></g>""", "motor-dc")

def servo():
    return svg(240, 210, shadow(120,188,74) + """
<rect x="58" y="58" width="124" height="118" rx="10" fill="url(#dark)"/>
<rect x="58" y="58" width="124" height="20" rx="9" fill="#585f68" opacity=".55"/>
<rect x="70" y="86" width="100" height="52" rx="7" fill="#23272c"/>
<rect x="78" y="94" width="84" height="36" rx="5" fill="#2f5bea"/>
<text x="120" y="117" text-anchor="middle" font-family="Arial" font-size="13" font-weight="bold" fill="#fff">SERVO</text>
<ellipse cx="120" cy="58" rx="30" ry="12" fill="#3a4048"/>
<ellipse cx="120" cy="54" rx="30" ry="12" fill="url(#grey)"/>
<ellipse cx="120" cy="52" rx="10" ry="6" fill="#8d959d"/>
<rect x="66" y="44" width="108" height="12" rx="6" fill="url(#grey)"/>
<rect x="40" y="48" width="26" height="8" rx="4" fill="url(#grey)"/>
<rect x="174" y="48" width="26" height="8" rx="4" fill="url(#grey)"/>
<rect x="40" y="48" width="26" height="8" rx="4" fill="none" stroke="#9aa1a9" stroke-width="2"/>
<rect x="174" y="48" width="26" height="8" rx="4" fill="none" stroke="#9aa1a9" stroke-width="2"/>
<path d="M182 150 q40 8 34 36" stroke="#c2382b" stroke-width="5" fill="none"/>
<path d="M182 158 q34 8 30 30" stroke="#17191d" stroke-width="5" fill="none"/>
<path d="M182 166 q28 6 26 24" stroke="#e8b21f" stroke-width="5" fill="none"/>""", "servo")

# ---------- CONNECTION ----------
def terminal_block():
    return svg(300, 150, shadow(150,128,110) + """
<rect x="34" y="40" width="232" height="76" rx="8" fill="#c9ced4"/>
<rect x="34" y="40" width="232" height="16" rx="8" fill="#eef0f3"/>
<g>
<rect x="44" y="56" width="44" height="52" rx="5" fill="#aab1b8"/>
<rect x="92" y="56" width="44" height="52" rx="5" fill="#aab1b8"/>
<rect x="140" y="56" width="44" height="52" rx="5" fill="#aab1b8"/>
<rect x="188" y="56" width="44" height="52" rx="5" fill="#aab1b8"/></g>
<g fill="url(#metal)"><circle cx="66" cy="72" r="13"/><circle cx="114" cy="72" r="13"/>
<circle cx="162" cy="72" r="13"/><circle cx="210" cy="72" r="13"/></g>
<g stroke="#5d656d" stroke-width="4"><path d="M58 72 h16"/><path d="M106 72 h16"/>
<path d="M154 72 h16"/><path d="M202 72 h16"/></g>
<g fill="#6a7078"><rect x="56" y="92" width="20" height="12" rx="3"/><rect x="104" y="92" width="20" height="12" rx="3"/>
<rect x="152" y="92" width="20" height="12" rx="3"/><rect x="200" y="92" width="20" height="12" rx="3"/></g>
<rect x="34" y="40" width="232" height="6" rx="3" fill="#fff" opacity=".6"/>""", "terminal-block")

# ---------- CONNECTORS ----------
def header8():
    return svg(320, 140, shadow(160,120,120,7) + """
<rect x="40" y="74" width="240" height="34" rx="5" fill="url(#dark)"/>
<rect x="40" y="74" width="240" height="10" rx="5" fill="#585f68" opacity=".55"/>
<g fill="url(#gold)">
<rect x="52" y="34" width="12" height="52" rx="3"/><rect x="82" y="34" width="12" height="52" rx="3"/>
<rect x="112" y="34" width="12" height="52" rx="3"/><rect x="142" y="34" width="12" height="52" rx="3"/>
<rect x="172" y="34" width="12" height="52" rx="3"/><rect x="202" y="34" width="12" height="52" rx="3"/>
<rect x="232" y="34" width="12" height="52" rx="3"/><rect x="262" y="34" width="12" height="52" rx="3"/></g>
<g fill="#fff" opacity=".45">
<rect x="54" y="36" width="4" height="46" rx="2"/><rect x="84" y="36" width="4" height="46" rx="2"/>
<rect x="114" y="36" width="4" height="46" rx="2"/><rect x="144" y="36" width="4" height="46" rx="2"/>
<rect x="174" y="36" width="4" height="46" rx="2"/><rect x="204" y="36" width="4" height="46" rx="2"/>
<rect x="234" y="36" width="4" height="46" rx="2"/><rect x="264" y="36" width="4" height="46" rx="2"/></g>
<circle cx="48" cy="84" r="4" fill="#8d959d"/>
<text x="160" y="122" text-anchor="middle" font-family="Arial" font-size="11" fill="#3a4048">1×8 · 2.54 mm</text>""", "header-8")

# ---------- LOGIC ----------
def and_gate_dip():
    return svg(320, 170, shadow(160,148,108) + """
<g fill="url(#metal)">
<rect x="58" y="24" width="13" height="34" rx="4"/><rect x="92" y="24" width="13" height="34" rx="4"/>
<rect x="126" y="24" width="13" height="34" rx="4"/><rect x="160" y="24" width="13" height="34" rx="4"/>
<rect x="194" y="24" width="13" height="34" rx="4"/><rect x="228" y="24" width="13" height="34" rx="4"/>
<rect x="58" y="112" width="13" height="34" rx="4"/><rect x="92" y="112" width="13" height="34" rx="4"/>
<rect x="126" y="112" width="13" height="34" rx="4"/><rect x="160" y="112" width="13" height="34" rx="4"/>
<rect x="194" y="112" width="13" height="34" rx="4"/><rect x="228" y="112" width="13" height="34" rx="4"/></g>
<rect x="44" y="50" width="212" height="70" rx="9" fill="url(#dark)"/>
<rect x="48" y="54" width="204" height="16" rx="7" fill="#4a515a" opacity=".55"/>
<path d="M140 50 a13 13 0 0 0 26 0 z" fill="#000"/>
<circle cx="66" cy="70" r="7" fill="#d8dde3"/>
<rect x="88" y="84" width="120" height="22" rx="4" fill="#1f6fb8"/>
<text x="148" y="100" text-anchor="middle" font-family="Arial" font-size="14" font-weight="bold" fill="#fff">74HC08</text>
<rect x="44" y="108" width="212" height="12" rx="5" fill="#000" opacity=".45"/>""", "and-gate")

# ---------- DRIVES ----------
def vfd():
    return svg(280, 220, shadow(140,198,92) + """
<rect x="52" y="26" width="176" height="166" rx="10" fill="url(#grey)"/>
<rect x="52" y="26" width="176" height="20" rx="9" fill="#fff" opacity=".7"/>
<rect x="66" y="54" width="148" height="44" rx="6" fill="#143d2a"/>
<rect x="72" y="60" width="136" height="32" rx="4" fill="#0b2a1c"/>
<text x="140" y="83" text-anchor="middle" font-family="monospace" font-size="20" font-weight="bold" fill="#5dff9d">50.0 Hz</text>
<g fill="#2a2e34"><rect x="66" y="108" width="44" height="24" rx="5"/><rect x="118" y="108" width="44" height="24" rx="5"/>
<rect x="170" y="108" width="44" height="24" rx="5"/><rect x="66" y="140" width="44" height="24" rx="5"/>
<rect x="118" y="140" width="44" height="24" rx="5"/><rect x="170" y="140" width="44" height="24" rx="5"/></g>
<g fill="#c9ced4" font-family="Arial" font-size="11" text-anchor="middle">
<text x="88" y="124">RUN</text><text x="140" y="124">STOP</text><text x="192" y="124">PROG</text>
<text x="88" y="156">▲</text><text x="140" y="156">▼</text><text x="192" y="156">ENT</text></g>
<g fill="#3a4048"><rect x="66" y="172" width="148" height="10" rx="4"/></g>
<g stroke="#6a7078" stroke-width="4"><path d="M62 36 v140"/><path d="M74 36 v140"/></g>
<text x="140" y="212" text-anchor="middle" font-family="Arial" font-size="12" fill="#3a4048">VFD · 1.5 kW</text>""", "vfd")

# ---------- INSTRUMENTS ----------
def multimeter():
    return svg(240, 300, shadow(120,278,72) + """
<rect x="46" y="22" width="148" height="256" rx="16" fill="#e8b21f"/>
<rect x="46" y="22" width="148" height="256" rx="16" fill="none" stroke="#8a6414" stroke-width="3"/>
<rect x="58" y="34" width="124" height="56" rx="8" fill="#143d2a"/>
<rect x="64" y="40" width="112" height="44" rx="5" fill="#0b2a1c"/>
<text x="120" y="72" text-anchor="middle" font-family="monospace" font-size="26" font-weight="bold" fill="#5dff9d">0.00</text>
<circle cx="120" cy="158" r="52" fill="#23272c"/>
<circle cx="120" cy="158" r="52" fill="none" stroke="#14161a" stroke-width="4"/>
<circle cx="120" cy="158" r="40" fill="url(#dark)"/>
<rect x="114" y="120" width="12" height="44" rx="6" fill="#c2382b"/>
<circle cx="120" cy="158" r="9" fill="#eef0f3"/>
<g fill="#c9ced4" font-family="Arial" font-size="10" text-anchor="middle">
<text x="120" y="118">V</text><text x="164" y="158">A</text><text x="120" y="204">Ω</text><text x="76" y="158">Hz</text></g>
<circle cx="86" cy="244" r="12" fill="#14161a"/><circle cx="86" cy="244" r="7" fill="#3a4048"/>
<circle cx="154" cy="244" r="12" fill="#14161a"/><circle cx="154" cy="244" r="7" fill="#c2382b"/>""", "multimeter")

# ---------- AUTOMATION ----------
def plc():
    return svg(300, 220, shadow(150,198,100) + """
<rect x="56" y="24" width="188" height="164" rx="9" fill="url(#grey)"/>
<rect x="56" y="24" width="188" height="22" rx="9" fill="#fff" opacity=".75"/>
<rect x="70" y="30" width="60" height="10" rx="4" fill="#2f5bea"/>
<rect x="70" y="56" width="104" height="40" rx="6" fill="#143d2a"/>
<text x="122" y="82" text-anchor="middle" font-family="monospace" font-size="15" font-weight="bold" fill="#5dff9d">RUN</text>
<g><circle cx="196" cy="62" r="6" fill="#2fd08a" filter="url(#glow)"/>
<circle cx="196" cy="82" r="6" fill="#3a4048"/><circle cx="196" cy="102" r="6" fill="#3a4048"/></g>
<g fill="url(#metal)"><rect x="70" y="112" width="160" height="14" rx="4"/></g>
<g fill="#6a7078"><circle cx="84" cy="119" r="4"/><circle cx="112" cy="119" r="4"/><circle cx="140" cy="119" r="4"/>
<circle cx="168" cy="119" r="4"/><circle cx="196" cy="119" r="4"/><circle cx="220" cy="119" r="4"/></g>
<g fill="url(#metal)"><rect x="70" y="140" width="160" height="14" rx="4"/></g>
<g fill="#6a7078"><circle cx="84" cy="147" r="4"/><circle cx="112" cy="147" r="4"/><circle cx="140" cy="147" r="4"/>
<circle cx="168" cy="147" r="4"/><circle cx="196" cy="147" r="4"/><circle cx="220" cy="147" r="4"/></g>
<rect x="70" y="166" width="160" height="14" rx="4" fill="#2f5bea"/>
<text x="150" y="177" text-anchor="middle" font-family="Arial" font-size="10" font-weight="bold" fill="#fff">PLC ·24 VDC</text>
<rect x="44" y="44" width="14" height="124" rx="5" fill="#8d959d"/>
<rect x="242" y="44" width="14" height="124" rx="5" fill="#8d959d"/>""", "plc")

BUILDERS = [
    # (category, builder)
    ("Power", battery9v), ("Power", transformer),
    ("Controls", estop), ("Controls", selector),
    ("Indicators", pilot_lamp), ("Indicators", seg7),
    ("Switching", contactor), ("Switching", relay),
    ("Protection", breaker), ("Protection", fuse),
    ("Passives", cap_polar), ("Passives", potentiometer),
    ("Sensors", pir), ("Sensors", ultrasonic),
    ("Motors", motor_dc), ("Motors", servo),
    ("Connection", terminal_block),
    ("Connectors", header8),
    ("Logic", and_gate_dip),
    ("Drives", vfd),
    ("Instruments", multimeter),
    ("Automation", plc),
]

if __name__ == "__main__":
    for cat, fn in BUILDERS:
        fn()
    print(f"generated {len(BUILDERS)} samples in {OUT}")
