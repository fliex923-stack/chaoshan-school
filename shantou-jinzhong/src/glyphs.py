from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
from pathlib import Path
import json
root=Path(__file__).resolve().parent
font=TTFont(root/'lib/LXGWWenKai-500.woff')
primary=font;tc=TTFont(root/'lib/TCSpecial.ttf');gs=primary.getGlyphSet()
class Poly(BasePen):
 def __init__(self):
  super().__init__(gs)
  self.paths=[]
 def _moveTo(self,p): self.paths.append([p])
 def _lineTo(self,p): self.paths[-1].append(p)
 def _curveToOne(self,a,b,c):
  p=self.paths[-1][-1]
  for t in [.25,.5,.75,1.]:
   self._lineTo(tuple(p[j]*(1-t)**3+3*a[j]*t*(1-t)**2+3*b[j]*t*t*(1-t)+c[j]*t**3 for j in [0,1]))
 def _qCurveToOne(self,a,b):
  p=self.paths[-1][-1]
  for t in [.33,.67,1.]:
   self._lineTo(tuple(p[j]*(1-t)**2+2*a[j]*t*(1-t)+b[j]*t*t for j in [0,1]))
g={}
for ch in sorted(set('0123456789三与严中书亭人动勤区厅双取叶四园图圆场大天头奋字学守实小山岸市广廣弧径教朴東林校梯棕楼榈榕檐汕海渡湾球百石礐第米素船荫行谨象运进远道金门题饶馆验')):
 font=tc if ord(ch) not in primary.getBestCmap() else primary;gs=font.getGlyphSet()
 if not ord(ch) in font.getBestCmap():
  print('Missing glyph',ch);continue
 pen=Poly()
 gs[font.getBestCmap()[ord(ch)]].draw(pen)
 paths=[list(reversed(c)) for c in pen.paths] if font is tc else pen.paths
 pts=sum(paths,[])
 x,y=zip(*pts)
 sc=max(max(x)-min(x),max(y)-min(y))
 g[ch]=[[[round((a-(max(x)+min(x))/2)/sc,4),round((b-(max(y)+min(y))/2)/sc,4)] for a,b in path] for path in paths]
(root/'glyphs.js').write_text('const GLYPHS='+json.dumps(g,ensure_ascii=False,separators=(',',':'))+';\n')
