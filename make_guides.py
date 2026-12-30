"""Generate public, progressively enhanced resource pages. Run from FrameKit."""
from pathlib import Path
from html import escape
import json
import product_pages as products
base=Path(__file__).parent
out=base/'guides'
L='../landing/index.html'
T,E,G='screenshot-templates','screenshot-examples','index'
H,B,C='screenshot-headlines','screenshot-localization','screenshot-checklist'
A,R,K='travel-app-screenshots','recipe-app-screenshots','sneaker-app-screenshots'
apps={
 A:(9,'Riva','Travel','Find a cove|Explore Oia|Drive the coast|Plan each day|Save places',
 'Turn a beautiful destination into a trip someone can actually plan. Riva moves from a single cove to a saved itinerary.',
 ['Open on the sailboat. The boat gives a sense of scale and leaves the water clear around it. A location label makes the promise specific.',
 'Move from an island to a village. Keep the place name and the map action visible so the second screen adds a decision.',
 'Use the road as a visual cue for movement. The orange car breaks up the sequence of blue scenes.',
 'Replace the full photograph with a day-by-day list. Small versions of familiar photos connect each stop to the itinerary.',
 'End on saved places. The repeated coast image tells people where to find a destination again.'],
 'If the app is built around offline maps, open with the map and a visible saved route. Keep the destination photography for the second frame.'),
 R:(10,'Zest','Recipes','Pasta in 20|Stack it high|Make it fresh|Plan meals|Shop the list',
 'Help a cook answer three questions before dinner. What looks good, how long will it take, and what do I need to buy?',
 ['Put the 20-minute dish first. The prep time on the screen backs up the headline, and a yellow plate sets the palette.',
 'Use a side view for the pancakes. It makes the stack easy to recognize after an overhead pasta shot.',
 'Switch to a savory breakfast. The toast and avocado show variety while the same recipe layout keeps the set familiar.',
 'Show the planner with dishes from the first three screens. A weekly list explains how individual recipes fit together.',
 'Close with ingredients and quantities. The difference between checked and unchecked boxes shows how the list works in a shop.'],
 'For a grocery-first app, start with the ingredient list. Follow it with a recipe that uses those exact ingredients.'),
 K:(11,'Kicklab','Sneakers','Run in red|Meet Alloy|Hit the trail|Next drops|Your picks',
 'Show the shoe first, then help shoppers compare models, follow a release and find a saved pair.',
 ['Lead with a bright shoe against sky blue. Keep the size picker in frame so a shopper can tell this is a product screen.',
 'Use a silver shoe on deep blue to introduce the second model. Hold the price and size controls in the same place for comparison.',
 'Show the tread of the trail shoe. A visible physical detail supports the use case better than a generic claim about performance.',
 'Change to a release calendar. Keep dates next to product thumbnails so the reminder action has context.',
 'Finish on a saved collection. Repeating the first three colors makes the collection feel like the result of the preceding choices.'],
 'For an upcoming launch, move the release calendar to the front. Put the date and reminder action together before showing product details.')}
meta={
T:('Templates','App screenshot templates','Choose a starting layout by what you need to show. Try five editable screens, change the headlines and preview your App Store or Google Play listing.',A),
E:('Examples','App screenshot examples','Compare 30 screenshots across six apps. Follow a trip, a purchase or a training plan, then see why each frame comes next.',K),
G:('Guides','Screenshot design guides','Work through the decisions behind a store listing. Draft a headline, adapt it for another language and check the final images before export.',R),
H:('Headline lab','Screenshot headline writer','Try a short promise above a real screen. Edit the words, check how they wrap and carry your headline into the screenshot editor.',A),
B:('Localization','Localize app screenshots','Compare English, Bosnian and German headlines on the same layout. Check the image, the text and the order before you create another language version.',R),
C:('Export checklist','App screenshot checklist','Review the full set before export. Check the story, the device frame, the store preview and the files you will hand off.',K)}
F,S,P='budget-app-screenshots','sleep-app-screenshots','running-app-screenshots'
apps.update({
 F:(12,'Tally','Budget','Your balance|See spending|Set a limit|Save for a trip|Review June',
 'Turn one month of sample data into a clear sequence. Start with the available balance, then explain what changed and how much remains.',
 ['Show the available amount above the trend. A balance is a snapshot, so the date range belongs on the chart rather than in the headline.',
 'Give the ring a denominator. Groceries account for $310 of the $620 spent, so the 50% label can be checked against the list.',
 'Move from what happened to what is left. With a $1,000 limit and $620 spent, the remaining $380 should be the largest number.',
 'Use a separate screen for the trip fund. The $1,500 total is accumulated savings, not this month’s cash flow.',
 'Close with the arithmetic. Income of $920 less $620 in spending gives a $300 change. Match those numbers to the previous screens.'],
 'For an expense tracker, start with the category breakdown. Make the reporting period visible before showing any comparison.'),
 S:(13,'Luma','Sleep','Last night|Spot patterns|Wind down|Play soft rain|Log a mood',
 'Pair a dark interface with a quiet story. Luma moves from a single night to a weekly pattern, an evening routine and a morning note.',
 ['Keep duration and date together. The moon is a visual cue, while the two timestamps explain where the duration comes from.',
 'Make the move from one night to seven nights explicit. A weekly average needs a different label from the latest entry.',
 'Show a start time with the real sequence of activities. The reader can see how a reminder turns into a routine.',
 'Choose an active player state. The waveform, selected sound and timer communicate more than an idle list of tracks.',
 'End with a saved check-in. Use invented journal entries and show the date next to the feeling so the screen has context.'],
 'If sound playback is the main feature, lead with the active player and put the timer next. Keep the sleep journal for the closing frame.'),
 P:(14,'Stride','Running','Map your run|Check splits|Plan a week|See distance|Reach 24 km',
 'Build a running recap around one route. Use the same units from the first kilometre to the weekly goal.',
 ['Put the shape of the route behind the distance. A fictional river loop keeps a real home address out of the shot.',
 'Show the fastest kilometre next to individual splits. A fastest pace of 4:50 is different from a run average of 5:00 per kilometre.',
 'Put the three scheduled runs in order. Two 5 km runs and an 8 km long run explain the 18 km total.',
 'Label May directly on the monthly chart. A large distance without a date range can look like a single outing.',
 'Close the loop with a goal that can be checked. Eighteen kilometres is 75% of 24 km, leaving 6 km for the next run.'],
 'For a training planner, start with the week and finish with the route. Keep the same distance unit across the plan, recap and goal.')})
titles=['Travel','Recipe','Sneaker','Budget','Sleep','Running']
themes=['coast','kitchen','drop','ledger','night','race']
cases=dict(zip(apps,themes))
layouts=cases|{G:'directory',T:'catalogue',E:'gallery',B:'language',H:'writer',C:'review'}
for k,subject in zip(apps,titles):
 meta[k]=(apps[k][1],subject+' app screenshots',apps[k][4],k)
for slug,info in products.metadata.items():
 meta[slug]=(*info,A)
 layouts[slug]=slug
def link(k,label=None):return f'<a href="{k}.html">{label or meta[k][0]}</a>'
def pic(k,i):
 n,name,cat,titles,*_=apps[k]
 return f'<img width="360" height="780" src="../landing/media/demo{n}-{i}.webp" alt="{name} · {titles.split("|")[i]}">'
def edit(k,i=0,label=None):
 return f'<a class="action" href="{L}?kit={apps[k][0]}&amp;screen={i+1}#studio">{label or "Edit "+apps[k][1]} ↗</a>'
def poster(k,i=0):
 return f'<div class="poster {k}" data-i="{i}"><strong>{apps[k][3].split("|")[i]}</strong>{pic(k,i)}</div>'
def tiles(keys):
 return '<div class="tiles">'+''.join(f'<a class="card" href="{k}.html"><div class="crop {art}">{pic(art,j%3)}</div><h3>{title} ↗</h3><p>{desc.split(". ")[0]}.</p></a>' for j,k in enumerate(keys) for _,title,desc,art in [meta[k]])+'</div>'
# Theme, editorial direction, and specific copy alternatives.
notes={
 A:('Destination first','Use a photograph with a clear subject at small sizes. On a planner, reserve at least one frame for the itinerary.','Discover more','Explore Oia','The village name tells a visitor exactly where this photograph was taken.'),
 R:('Recipe cards','Repeat the dish name in the planner. The same ingredient should be recognizable from recipe to shopping list.','Delicious food','Pasta in 20','The dish and preparation time help someone choose dinner quickly.'),
 K:('Product launch','Keep one camera angle across color variants. Change the angle when a specific detail, such as tread, matters.','New arrivals','Next drops','The release calendar gives this phrase a clear meaning.'),
 F:('Monthly snapshot','Give each chart a time window. Place the number and unit together so the meaning survives a tight crop.','Take control','Review June','The month names the exact period that the summary covers.'),
 S:('Evening routine','Keep controls and labels visible against the dark background. Check the smallest timestamp on a dim display.','Feel better','Play soft rain','The selected sound is visible. A claimed result would be hard to demonstrate in one image.'),
 P:('Route recap','Show a route, a split and a goal in that order when the runner wants a recap. Keep labels short around dense maps.','Go further','Reach 24 km','A distance is easier to compare with the progress ring than an abstract promise.')}
def row(a,ids):
 return ''.join(f'<a href="{a}.html#frame{i+1}">{poster(a,i)}</a>' for i in ids)
def tools():
 return '<div class="tools">'+''.join(f'<a href="{x}.html"><b>0{i+1}</b><span>{meta[x][0]}<i>{s}</i></span>↗</a>' for i,(x,s) in enumerate([(H,'Draft a title on six layouts'),(B,'Compare three languages'),(C,'Review ten checks and file sizes')]))+'</div>'
def case(k):
 n,name,cat,titles,_,points,tip=apps[k]
 heading,tip2,before,after,why=notes[k]
 links=''.join(f'<a href="#frame{i+1}">0{i+1} · {t}</a>' for i,t in enumerate(titles.split('|')))
 cards=''.join(f'<article id="frame{i+1}">{poster(k,i)}<div><small>0{i+1} / 05</small><h3>{t}</h3><p>{points[i]}</p>{edit(k,i,"Edit screen "+str(i+1))}</div></article>' for i,t in enumerate(titles.split('|')))
 return f'''<div class="stops">{links}</div><h2>{heading}</h2><p>{tip2}</p><div class="story">{cards}</div>
 <aside class="rewrite"><small>Headline edit</small><h2><del>{before}</del> → {after}</h2><p>{why}</p>{link(H,'Write your own headline ↗')}</aside>
 <section class="alternate"><h2>When to change the order</h2><p>{tip}</p>{link(E,'Compare all six sequences →')}</section>'''
def content(k):
 if k==products.AI:return products.planner(apps,poster)
 if k==products.PRICE:return products.pricing()
 if k==products.FAQ:return products.faq()
 if k in apps:return case(k)
 if k==G:return '<h2>Choose by screenshot type</h2><p>Use a destination or a recipe to study photography. Try a budget or a run to see how to label numbers. Compare the sleep journal and the sneaker shop for two ways to handle dark screens.</p>'+tiles(apps)+'<aside><h2>Start with a five-frame outline</h2><ol>'+''.join('<li>'+x+'</li>' for x in ['Name one task. Write it down before opening the editor.','Show the first choice the user makes. A destination or a product works well.','Show a screen that explains the difference between two choices.','Reveal the next step, such as a reminder or a shopping list.','End with something the user keeps. Try a saved route, a finished plan or a journal entry.'])+'</ol>'+link(T,'Choose a layout →')+'</aside>'
 if k==T:
  filters=''.join(f'<button aria-pressed="{str(i==0).lower()}">{s}</button>' for i,s in enumerate(['All six']+[a[2] for a in apps.values()]))
  cards=''.join(f'<article class="template"><div class="pair">{row(a,[0,1])}</div><h3>{apps[a][1]} · {apps[a][2]}</h3><p>{notes[a][1]}</p><div>{edit(a)} {link(a,"See all five →")}</div></article>' for a in apps)
  return f'<div class="filters" hidden>{filters}</div><div class="tiles">{cards}</div><aside><h2>What to keep when you swap images</h2><p>For a photo, keep the subject away from the top edge where the device frame can hide it. For a chart, keep the axis labels and date range inside the crop. For a list, show enough rows to explain what a tap will open.</p>{link(C,"Review the export checklist →")}</aside>'
 if k==E:
  return '<div class="stops">'+''.join(f'<a href="#case{i}">{apps[a][1]}</a>' for i,a in enumerate(apps))+'</div>'+''.join(f'<section class="series" id="case{j}"><small>0{j+1} / {apps[a][2]}</small><h2>{apps[a][1]}</h2><p>{apps[a][4]}</p><div class="strip">{row(a,range(5))}</div><p><b>Look for</b> · {notes[a][1]}</p>{link(a,"Read the screen breakdown →")}</section>' for j,a in enumerate(apps))
 if k==H:
  options=''.join(f'<option value="{v[0]}" data-path="{a}" data-title="{v[3].split("|")[0]}">{v[1]} · {v[2]}</option>' for a,v in apps.items())
  prompts='<section><h2>Six headline edits</h2>'+''.join(f'<article class="line"><b>{apps[a][1]}</b><span><del>{u}</del> → {v}</span><p>{why}</p></article>' for a,(_,_,u,v,why) in notes.items())+'</section>'
  return f'''<section class="lab"><div><label for="sample">Example app</label><select id="sample">{options}</select><label for="copy">Your headline</label><input id="copy" maxlength="33" value="Find a cove"><output id="count" for="copy"></output><div class="suggest"></div>{edit(A,0,"Try in editor")}<p class="hint">33 characters in this demo. Your draft stays in this tab.</p></div>{poster(A)}</section>'''+prompts
 if k==B:
  return '<div class="trans"><label for="width">Preview width</label><input type="range" id="width" min="112" max="255" value="204"><output for="width">204 px</output></div>'+translations()+'<h2>What else changes?</h2>'+''.join(f'<article class="line"><b>{t}</b><span>{sample}</span><p>{tip}</p></article>' for t,sample,tip in [('Prices','$12.50 → 12,50 €','Use local sample data in the app. Replacing a currency sign alone can misrepresent the price.'),('Dates','06/07 → 7 June','Spell out the month in a headline when the numeric date could be read two ways.'),('Units','5 km → 3.1 mi','Update both the route summary and the pace unit. Retake the screen after changing preferences.')])
 return '<div class="audit"><div class="meter"><small>Review progress</small><strong>0%</strong><progress value="0" max="10"></progress><p>Check each item against the actual images. Progress stays in this tab.</p><a href="#files">Inspect files ↓</a></div>'+checklist()+'</div><aside id="files"><h2>Inspect your files</h2><p>Choose PNG, JPEG or WebP screenshots to compare pixel sizes and orientation. Files stay in your browser. Check the final dimensions against your store upload form.</p><input aria-label="Inspect screenshots" type="file" accept="image/png,image/jpeg,image/webp" multiple><div role="status"></div></aside>'
def translations():
 if k==B:return '''<p>Compare these headlines at the same width. The time stays visible in the recipe, so the shorter version can leave the unit to the image.</p><div class="tiles">'''+''.join(f'<article>{poster(R).replace("Pasta in 20",t,1)}<h3>{lang}</h3><p>{note}</p></article>' for lang,t,note in [('English','Pasta in 20','A short line leaves space above the plate. The recipe shows the 20-minute duration.'),('Bosnian','Pasta za 20','Keep the word “za” with the number when you adjust line breaks. Check the ingredient names too.'),('German','Pasta in 20 Minuten','The explicit unit takes more space. Compare two lines before making every headline smaller.')])+'''</div><aside><h2>Check the capture too</h2><p>These examples change the headlines only. For a finished listing, switch the app language and retake the screen. Look for mixed-language buttons, quantities, currency and dates. Ask a native speaker to review the set in order.</p><p>Open the recipe set and choose Localize to compare the six language and layout variations.</p>'''+edit(R)+'</aside>'
def checklist():
 checks=['The first image makes sense without the app description.','Each following screen adds a different action or result.','Every headline describes a feature visible in the current app.','No frame covers a price, button or navigation label.','The headline is readable at thumbnail size.','Names, emails and payment details use safe example data.','Screens and captions use the intended language and units.','The selected device and store match the planned listing.','The store preview has the right order and no unexpected crops.','I opened the exported images and checked their size against the current upload form.']
 return '<section class="checks"><h2>Before you export</h2><output aria-live="polite"></output>'+''.join(('<h3>'+{0:'Story',3:'Layout and content',7:'Store and files'}[j]+'</h3>' if j in [0,3,7] else '')+f'<label><input type="checkbox">{s}</label>' for j,s in enumerate(checks))+'<button hidden>Reset checklist</button></section>'
nav=link(T)+f'<a href="{L}#studio">Try editor</a>'+link(products.AI)+link(E)+link(products.PRICE)+link(G)+link(products.FAQ)
def lead(k):
 label,title,desc,art=meta[k]
 words=title.split()
 h=f'<small>FrameKit / {label}</small><h1>{" ".join(words[:-1])} <em>{words[-1]}</em></h1><p>{desc}</p>'
 if k in apps:
  art={A:[0,1],R:[0,1,2],K:[2,0],F:[0,2],S:[0],P:[0,4]}[k]
  return '<div>'+h+edit(k)+'</div><div class="splash">'+''.join(pic(k,i) for i in art)+'</div>'
 if k==G:return '<div>'+h+'</div>'+tools()
 if k==E:return '<div>'+h+'</div><div class="reel">'+''.join(f'<a href="#case{i}">{pic(a,0)}</a>' for i,a in enumerate(apps))+'</div>'
 return h
for k,(label,title,desc,art) in meta.items():
 parent=E if k in apps else G if k in [H,B,C] else None
 crumbs=f'<a href="{L}">Home</a> / '+(link(parent)+' / ' if parent else '')+label
 intro='' if k in products.metadata else '<section class="lead">'+lead(k)+'</section>'
 page=f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{title} | FrameKit</title><meta name="description" content="{escape(desc)}"><link rel="icon" href="../assets/framekit.svg"><link rel="stylesheet" href="library.css"><script defer src="library.js"></script></head>
<body class="{layouts[k]}"><header><a class="logo" href="{L}"><img src="../assets/framekit.svg" alt="" width="32" height="32">FrameKit</a><nav>{nav.replace('href="'+(parent or k)+'.html"','aria-current="true" href="'+(parent or k)+'.html"')}</nav><a class="action" href="../studio/index.html">Open Studio ↗</a></header>
<main><div class="crumb">{crumbs}</div>{intro}
<div id="start">{content(k)}</div><section class="more"><h2>Keep exploring</h2>{tiles([T,E,G] if k in apps or k in products.metadata else [H,B,C] if k in [T,E] else [T,E,C] if k==G else [x for x in [H,B,C,T] if x!=k])}</section></main><footer>{nav}</footer></body></html>'''
 (out/(k+'.html')).write_text(page)
mapping=base/'assets/pages.json'
data=json.loads(mapping.read_text())
data['guides']={k:v[1] for k,v in meta.items()}
mapping.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
