# Ícones de uso do FestOff: desenhos planos, cantos redondos, cores da marca. Cada um num quadro 200x200.
T='#14112B'; B='#FBFAFE'; RX='#7B5CFF'; MG='#C13CFF'; RS='#FF4F6D'; LJ='#FF5E3A'; AM='#FFB703'; LM='#B8D94A'; MR='#00C2A8'
def sem_sinal(c1=B,c2=AM):
  b=''.join(f'<rect x="{38+i*34}" y="{150-h}" width="24" height="{h}" rx="8" fill="{c1}" opacity="{0.55+i*0.15}"/>' for i,h in enumerate([36,64,92,120]))
  return b+f'<path d="M42 48 L 160 160" stroke="{T}" stroke-width="26" stroke-linecap="round"/><path d="M42 48 L 160 160" stroke="{c2}" stroke-width="14" stroke-linecap="round"/>'
def pin(c=B,dot=LJ):
  return f'<ellipse cx="100" cy="182" rx="34" ry="8" fill="{T}" opacity=".25"/><path d="M100 178 C 72 140 46 114 46 84 A 54 54 0 1 1 154 84 C 154 114 128 140 100 178 Z" fill="{c}"/><circle cx="100" cy="84" r="22" fill="{dot}"/><circle cx="100" cy="84" r="9" fill="{c}"/>'
def mapa(c=B):
  return f'<path d="M24 62 L 74 44 L 126 62 L 176 44 L 176 156 L 126 174 L 74 156 L 24 174 Z" fill="{c}"/><path d="M74 44 L 74 156 M126 62 L 126 174" stroke="{T}" stroke-width="6" opacity=".18"/><path d="M40 140 C 70 120 90 150 120 118 S 150 92 162 80" fill="none" stroke="{LJ}" stroke-width="7" stroke-linecap="round" stroke-dasharray="2 14"/>'
def caixa_som():
  return f'<rect x="54" y="22" width="92" height="158" rx="18" fill="{T}"/><circle cx="100" cy="62" r="18" fill="#2A2550"/><circle cx="100" cy="62" r="8" fill="{MR}"/><circle cx="100" cy="128" r="34" fill="#2A2550"/><circle cx="100" cy="128" r="21" fill="{MG}"/><circle cx="100" cy="128" r="7" fill="{B}"/><path d="M158 96 C 170 112 170 144 158 160 M172 84 C 190 110 190 146 172 172" fill="none" stroke="{T}" stroke-width="7" stroke-linecap="round"/>'
def amigos():
  return f'<circle cx="130" cy="66" r="24" fill="{T}"/><path d="M92 170 Q 92 108 130 104 Q 168 108 168 170 Z" fill="{T}"/><circle cx="78" cy="80" r="28" fill="{B}"/><path d="M32 176 Q 32 120 78 116 Q 124 120 124 176 Z" fill="{B}"/><path d="M150 30 c 6 -10 22 -6 18 6 c -2 8 -12 14 -18 18 c -6 -4 -16 -10 -18 -18 c -4 -12 12 -16 18 -6 z" fill="{RS}"/>'
def pulseira():
  return f'<ellipse cx="100" cy="104" rx="74" ry="46" fill="none" stroke="{MG}" stroke-width="22"/><ellipse cx="100" cy="104" rx="74" ry="46" fill="none" stroke="{B}" stroke-width="4" stroke-dasharray="6 10" opacity=".5"/><rect x="72" y="126" width="56" height="40" rx="9" fill="{AM}"/><path d="M84 138 h32 M84 146 h20 M84 154 h26" stroke="{T}" stroke-width="5" stroke-linecap="round"/>'
def mochila():
  return f'<path d="M78 46 C 78 24 122 24 122 46" fill="none" stroke="{T}" stroke-width="10" stroke-linecap="round"/><rect x="46" y="44" width="108" height="140" rx="32" fill="{B}"/><path d="M46 92 Q 100 116 154 92" fill="none" stroke="{T}" stroke-width="6" opacity=".2"/><rect x="66" y="118" width="68" height="48" rx="14" fill="{AM}"/><rect x="92" y="112" width="16" height="16" rx="5" fill="{T}"/>'
def barraca():
  return f'<path d="M100 36 L 176 168 L 24 168 Z" fill="{RX}"/><path d="M100 36 L 176 168 L 132 168 Z" fill="{T}" opacity=".18"/><path d="M100 84 L 130 168 L 70 168 Z" fill="{T}"/><path d="M100 36 L 100 14" stroke="{T}" stroke-width="5" stroke-linecap="round"/><path d="M100 14 L 126 22 L 100 30 Z" fill="{LJ}"/><path d="M14 170 H 186" stroke="{T}" stroke-width="7" stroke-linecap="round"/>'
def agua():
  return f'<rect x="80" y="16" width="40" height="18" rx="6" fill="{T}"/><rect x="86" y="32" width="28" height="18" fill="{MR}" opacity=".7"/><rect x="62" y="48" width="76" height="136" rx="24" fill="{MR}"/><path d="M62 104 C 80 94 96 116 116 104 S 134 96 138 100 L 138 160 C 138 174 128 184 114 184 L 86 184 C 72 184 62 174 62 160 Z" fill="{RX}" opacity=".55"/><path d="M80 70 V 92" stroke="{B}" stroke-width="7" stroke-linecap="round" opacity=".8"/>'
def nota():
  return f'<path d="M78 150 V 52 L 156 36 V 134" fill="none" stroke="{B}" stroke-width="12" stroke-linejoin="round"/><path d="M78 52 L 156 36 V 64 L 78 80 Z" fill="{B}"/><ellipse cx="62" cy="152" rx="24" ry="18" fill="{B}"/><ellipse cx="140" cy="136" rx="24" ry="18" fill="{B}"/>'
def bussola():
  return f'<circle cx="100" cy="100" r="76" fill="none" stroke="{B}" stroke-width="10"/><path d="M100 26 V 40 M100 160 V 174 M26 100 H 40 M160 100 H 174" stroke="{B}" stroke-width="8" stroke-linecap="round"/><path d="M100 46 L 120 100 L 80 100 Z" fill="{LJ}"/><path d="M100 154 L 120 100 L 80 100 Z" fill="{B}"/><circle cx="100" cy="100" r="9" fill="{T}" stroke="{B}" stroke-width="4"/>'
def ingresso():
  return f'<path d="M24 60 H 176 V 86 A 14 14 0 0 0 176 114 V 140 H 24 V 114 A 14 14 0 0 0 24 86 Z" fill="{T}" transform="rotate(-10 100 100)"/><g transform="rotate(-10 100 100)"><path d="M132 66 V 134" stroke="{AM}" stroke-width="4" stroke-dasharray="6 7"/><path d="M78 80 l 6 13 l 14 2 l -10 10 l 2 14 l -12 -7 l -12 7 l 2 -14 l -10 -10 l 14 -2 z" fill="{AM}"/></g>'
def sol():
  rays=''.join(f'<path d="M100 120 L {100+74*__import__("math").cos(a):.1f} {120-74*__import__("math").sin(a):.1f}" stroke="{AM}" stroke-width="8" stroke-linecap="round" stroke-dasharray="0 52 30 0"/>' for a in [__import__("math").radians(d) for d in (20,50,90,130,160)])
  return rays+f'<path d="M50 120 A 50 50 0 0 1 150 120 Z" fill="{AM}"/><path d="M18 122 H 182" stroke="{T}" stroke-width="8" stroke-linecap="round"/><path d="M40 148 C 60 138 76 158 96 148 S 132 138 150 148" fill="none" stroke="{B}" stroke-width="7" stroke-linecap="round"/><path d="M64 172 C 80 164 96 180 112 172 S 132 164 140 170" fill="none" stroke="{B}" stroke-width="7" stroke-linecap="round" opacity=".7"/>'
TODOS={'sem-sinal':sem_sinal,'mapa':mapa,'pin':pin,'caixa-de-som':caixa_som,'amigos':amigos,'pulseira':pulseira,'mochila':mochila,'barraca':barraca,'agua':agua,'line-up':nota,'direcao':bussola,'ingresso':ingresso,'por-do-sol':sol}
def svg(nome,bg=None,size=200):
  b=f'<rect width="200" height="200" rx="40" fill="{bg}"/>' if bg else ''
  return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="{size}" height="{size}">{b}{TODOS[nome]()}</svg>'
