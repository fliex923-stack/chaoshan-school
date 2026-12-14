from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
from pathlib import Path
import json
root=Path(__file__).resolve().parent
font=TTFont(root/'lib/LXGWWenKai-500.woff')
gs=font.getGlyphSet()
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
for ch in sorted(set('0123456789一上与中书云亭代凤凰动勤千华南古史叶向园场城堂墙士多奋学实小山岸崖州市年廊径才摩教方时月杯林校棕楼榕毓水求江泼活潮灵物球皓秀科第篮精臻英荫览谣起运远连选造酬金长门阶院青韩馆验')):
 if not ord(ch) in font.getBestCmap():
  print('Missing glyph',ch);continue
 pen=Poly()
 gs[font.getBestCmap()[ord(ch)]].draw(pen)
 paths=pen.paths
 pts=sum(paths,[])
 x,y=zip(*pts)
 sc=max(max(x)-min(x),max(y)-min(y))
 g[ch]=[[[round((a-(max(x)+min(x))/2)/sc,4),round((b-(max(y)+min(y))/2)/sc,4)] for a,b in path] for path in paths]
(root/'glyphs.js').write_text('const GLYPHS='+json.dumps(g,ensure_ascii=False,separators=(',',':'))+';\n')
