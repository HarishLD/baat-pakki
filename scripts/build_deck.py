"""Rebuild the selectable-text submission PDF. Requires reportlab (authoring only)."""
from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.platypus import Paragraph
from reportlab.lib.styles import ParagraphStyle
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'submission'/'Baat-Pakki-Pitch.pdf'
W,H=960,540
GREEN='#17614c'; DARK='#182e2a'; MUTED='#52685e'; BG='#f4f7f5'; GOLD='#d69d34'
c=canvas.Canvas(str(OUT),pagesize=(W,H))
c.setTitle('Baat Pakki - Build for Bharat');c.setAuthor('Team Vox Commit')
def text(s,x,y,width,size=18,color=DARK,bold=False):
 style=ParagraphStyle('p',fontName='Helvetica-Bold' if bold else 'Helvetica',fontSize=size,leading=size*1.35,textColor=HexColor(color))
 p=Paragraph(s,style);pw,ph=p.wrap(width,1000);p.drawOn(c,x,y-ph);return y-ph

def page(n,kicker,title,subtitle=''):
 c.setFillColor(HexColor(BG));c.rect(0,0,W,H,fill=1,stroke=0)
 c.setFillColor(HexColor(GREEN));c.rect(0,H-10,W,10,fill=1,stroke=0)
 text('BAAT PAKKI',44,504,400,12,GREEN,True)
 text(kicker.upper(),44,469,850,12,MUTED,True)
 text(title,44,438,875,33,DARK,True)
 if subtitle:text(subtitle,44,380,870,17,MUTED)
 c.setStrokeColor(HexColor('#dbe4df'));c.line(44,45,916,45)
 text('VOX COMMIT  /  WISPR x SCALER  /  WORKING PROTOTYPE',44,32,800,10,MUTED)
 text(f'{n:02d} / 07',865,32,60,10,MUTED)
def box(x,y,w,h,title,body,fill='#ffffff'):
 c.setFillColor(HexColor(fill));c.roundRect(x,y-h,w,h,14,fill=1,stroke=0)
 end=text(title,x+20,y-20,w-40,20,GREEN,True)
 text(body,x+20,end-16,w-40,16,DARK)
def end():c.showPage()
page(1,'Livelihoods and small business','Same price. Different understanding.','A Tamil-first voice assistant for workers and customers to clarify a job before it starts.')
box(44,325,420,140,'Worker: INR 8,000','Labour only. The customer buys the paint.')
box(484,325,432,140,'Customer: INR 8,000','I thought the paint was included.','#fff0d2')
text('Baat Pakki compares two independent accounts and asks both people to approve the same clarified version.',44,149,865,23,GREEN,True)
end()
page(2,'Problem and users','An oral agreement can hide a mismatch.','First users: Tamil-speaking painters and household customers sharing one phone.')
box(44,322,275,205,'What can go wrong','The amount matches, but materials, exclusions, time or payment terms differ. A later addition can quietly change the job.')
box(335,322,275,205,'Why speaking fits','Describe familiar work naturally, hear it read back, and correct one detail at a time. No account creation or second phone is needed.')
box(626,322,290,205,'What we must validate','Will both people take time to clarify? Can each repeat the same meaning back? These are product hypotheses, not completed user research.')
end()
page(3,'Working product','Hear separately. Clarify together.','The worker account is hidden during normal customer capture.')
for x,t,b in [(44,'01  Speak','Separate consent, language and account. Real browser microphone input.'),(266,'02  Review','Transcript plus editable terms. Speak one missing or incorrect detail.'),(488,'03  Compare','Missing and conflicting fields remain open. Both give a clarification.'),(710,'04  Confirm','Two explicit acknowledgements of the same version. Saved edits reset both.')]:
 box(x,320,206,207,t,b)
text('A separate addition preserves the original job and requires its own two approvals.',44,87,870,17,GREEN,True)
end()
page(4,'Evidence and boundaries','Built and checked. Claims kept narrow.','18 passing automated tests cover agreement rules and all five staged scenarios.')
box(44,320,420,227,'Implemented','Tamil/English browser speech; individual field correction; independent accounts; ambiguity blocking; two-role version approvals; optional local records; one separate addition.')
box(484,320,432,227,'Verification and limits','Browser QA reached confirmed base and addition states. Initial real Tamil recognition and playback were tested by the builder. The expanded full live walkthrough remains a manual check.<br/><br/>No general LLM interpreter or identity verification.')
end()
page(5,'Market and impact','Start with 10 people. Measure understanding.','Proposed Tamil-speaking pilot in one neighbourhood; no market-size or adoption claim.')
box(44,321,420,215,'First pilot: five pairs','Recruit 5 workers and 5 customers through personal introductions and paint shops. Observe one job conversation per pair with consent.<br/><br/>Target: at least 4 of 5 pairs finish and independently repeat the agreed price, materials and scope correctly.')
box(484,321,432,215,'Illustrative reachable segment','Planning assumption: 20 workers x 5 jobs per month = 100 job conversations per month. This is a recruitment target, not measured demand or national market size.<br/><br/>Track completion time, correction rate, unresolved cases and false matches. Target zero false confirmations.')
end()
page(6,'Dependencies and risks','Fail visibly. Keep control with both people.','No application API keys or paid model dependency. This does not mean offline speech.')
box(44,322,420,245,'Dependencies / continuity','Browser SpeechRecognition: service and network dependent. Failure offers typed entry.<br/><br/>Device speech synthesis: requires a matching voice; text remains visible.<br/><br/>Node + Docker serve the app; localStorage is optional. If a future speech API adds cost, measure usage and keep manual fallback.')
box(484,322,432,245,'Main risk / response','Misheard amounts or pressured consent can create false confidence. Repeat consequential terms, require two explicit approvals, and leave disputes open.<br/><br/>Shared-device records are not identity proof. Minimise personal data, store no raw audio, offer deletion and disclose remaining limits.')
end()
page(7,'Launch and next steps','Earn trust in one trade before expanding.','The prototype is a conversation aid, not a payment platform or a dispute judge.')
box(44,322,275,218,'Week 1: observe','Run the five-pair pilot. Review Tamil wording and microphone failures. Compare each person\'s spoken understanding with the saved summary.')
box(335,322,275,218,'Weeks 2–4: improve','Fix the most frequent corrections. Test other devices and accents. Expand phrase coverage only from observed failures; repeat comprehension checks.')
box(626,322,290,218,'Reach first users','Ask participating workers and paint shops for introductions. Keep the pilot free. Test willingness to reuse before considering a paid worker tool or additional trades.')
text('The promise: find the difference before the work starts.',44,81,870,18,GREEN,True)
end()
c.save()
print(OUT)
