"""Public product pages rendered by make_guides.py."""
from html import escape
AI,PRICE,FAQ='framekit-ai','pricing','faq'
metadata={
 AI:('FrameKit AI','FrameKit AI screenshot planner','Turn a short brief into a five-screen outline. Try six sample apps, compare headline styles and open your draft in the FrameKit editor.'),
 PRICE:('Pricing','FrameKit pricing and plans','Compare Free and Pro, preview monthly and yearly pricing, and try editable backgrounds for Stride, Sola and Stereo before choosing a plan.'),
 FAQ:('FAQ','FrameKit frequently asked questions','Find answers about importing app screenshots, editing templates, saving projects, exporting PNGs, plan previews and the FrameKit AI demo.')}
questions=[
 ('Getting started',[
 ('account','Can I try FrameKit without an account?','Yes. Open the interactive landing editor, choose an example and change a headline or angle. Sign in to use the full Studio and work with your own files.','../landing/index.html#studio','Try the editor'),
 ('import','How do I replace the sample images?','Open Studio and choose Import screens to fill a set. To test one image first, select the screen and replace just its capture. Check the crop before importing the rest.','../studio/index.html','Open Studio'),
 ('sets','Which starter layout should I use?','Use a photo-led layout for a destination or recipe. Choose a chart-led layout for budgets and workout recaps. Check how much of the first image stays legible at thumbnail size.','screenshot-templates.html','Browse templates'),
 ('platforms','Can I design for both stores?','Yes. Switch between App Store and Google Play, then inspect the listing and search previews. Check device and language for each store before exporting. You upload the files yourself.','../landing/index.html#studio','See both previews')]),
 ('Editing',[
 ('patterns','Can I change a Free background?','Yes. Open a Free collection, select a screen and open Background studio. Adjust its colors, angle or scale. Choose the current screen or the full set before applying a change.','pricing.html#starters','See the Free sets'),
 ('copy','Why does a translated headline wrap?','The translated phrase may occupy more horizontal space. Try a shorter action verb or move a detail into the subtitle. Preview the longest translation before changing the size across the whole set.','screenshot-localization.html','Compare languages'),
 ('crop','What if the phone frame hides a button?','Reduce the device scale or move the phone away from the edge. Check the original capture too. A missing part of the app cannot be recovered by changing the frame.','screenshot-checklist.html','Check the layout'),
 ('tablet','Can I use a phone capture for a tablet?','A phone capture works for a draft. Replace it with a tablet capture that shows the actual tablet layout before you submit. Check orientation and margins again.','screenshot-checklist.html#files','Inspect image dimensions')]),
 ('Projects and export',[
 ('backup','Where are my projects saved?','Studio saves projects in this browser. Before changing devices, browser profiles or site addresses, use Project settings → Download project file. Keep a separate copy of your source images and exports.','../studio/index.html','Open Studio'),
 ('restore','Why is a project missing after sign-in?','Check the original browser profile, device and site address. Signing in does not sync local projects. If you saved a project file, import that backup. Clearing browser data can remove the local copy.','../studio/index.html','Return to Studio'),
 ('formats','When should I use PNG, ZIP or a project file?','Use a PNG for one final image. The Pro preview groups multiple exported images into a ZIP. A project file preserves the editable design for later changes.','pricing.html#compare','Compare export options'),
 ('size','How do I check the dimensions before upload?','Choose your final images in the file inspector. It reports pixels, orientation and file size. If dimensions differ, separate the device sets and check each group against its store upload form.','screenshot-checklist.html#files','Open file inspector')]),
 ('Plans and AI',[
 ('variation','What counts as a variation?','A template is a starting design. A variation is an edited set. In the landing demo, changing one set several times uses one of the five demo variations.','pricing.html','See plan details'),
 ('billing','Will trying Pro charge me?','No. Pro is a preview in this build. Choosing monthly or yearly updates the estimate. You can explore the demo without entering a card.','pricing.html#plans','View the estimate'),
 ('share','Does the template reward post to my account?','No. The share flow demonstrates a one-time reward of five extra templates. It does not publish a post or unlock a live entitlement.','../landing/index.html#pricing','See the reward demo'),
 ('model','Does FrameKit AI send my images to a model?','The planner uses local examples. It never requests a key, contacts a model or uploads screenshots. The MCP connection shown on the landing page is a permissions walkthrough.','framekit-ai.html','Try the planner'),
 ('subscription','Does Pro include an AI subscription?','Provider access would be separate. The proposed MCP connection would use your compatible client and its own account. A provider account is unnecessary for the scripted preview.','framekit-ai.html#connection','How the preview works')])]
def faq():
 groups=''.join(f'<button type="button" aria-pressed="false">{group}</button>' for group,_ in questions)
 entries=''
 for group,items in questions:
  entries+=f'<section class="answers"><h2>{group}</h2>'
  for slug,q,a,url,label in items:
   entries+=f'<details id="{slug}"><summary>{escape(q)}</summary><p>{escape(a)}</p><div><a href="{url}">{label} ↗</a><a href="#{slug}">Link to answer</a></div></details>'
  entries+='</section>'
 return f'''<section class="helphead"><small>Help center</small><h1>How can we <em>help?</em></h1>
 <label class="query"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15L22 22"/></svg><input type="search" aria-label="Search questions and answers" placeholder="Search for imports, PNG, AI…" id="question"></label>
 <div>Popular <a href="#backup">Saving a project</a><a href="#patterns">Free backgrounds</a><a href="#formats">Export</a></div></section>
 <div class="helpbody"><div class="topics"><small>Browse topics</small><button type="button" aria-pressed="true">All questions</button>{groups}</div>
 <div><div class="resultbar"><output aria-live="polite">{sum(len(x) for _,x in questions)} questions</output><button id="clear" hidden>Clear filters</button></div>
 <p class="empty" hidden>No matching answers. Try a shorter word like “image” or “plan”, or clear the filters.</p>{entries}</div></div>'''
def pricing():
 starters=''
 for k,(name,tag,note) in enumerate([
 ('Stride','City lanes','Sweeping tracks frame a running route. Move the angle to follow the map.'),
 ('Sola','Soft pools','Rounded shapes drift behind the phone. Try warm peach for morning and lilac for evening.'),
 ('Stereo','Vinyl','Record grooves echo the album art. Change the accents while keeping the headline area quiet.')]):
  film=''.join(f'<img src="../landing/media/edition{k}0{i}.webp" alt="{name} Free screen {i+1}" loading="lazy">' for i in range(5))
  starters+=f'<article><div class="freeFilm">{film}</div><h3>{name} · {tag}</h3><p>{note}</p><a href="../studio/index.html?edition={k}&amp;style=free">Open {name} Free ↗</a></article>'
 rows=[('Good for','A first listing or a single update','Several stores, languages or releases'),('Designs','5 design variations','Signature collections and variations'),('Backgrounds','Editable shapes, waves and rings','Free backgrounds plus Pro art direction'),('Store previews','App Store and Google Play','App Store and Google Play'),('Image export','Individual PNGs','Individual PNGs and batch ZIP'),('AI','Local brief planner','MCP connection preview. Provider plan separate.')]
 return '''<section class="plansIntro"><small>Pricing preview</small><h1>Start free. <em>Scale up.</em></h1><p>Choose how you want to export. Explore both plans without entering payment details.</p>
 <div class="cycle" id="plans"><button aria-pressed="true">Monthly</button><button aria-pressed="false">Yearly · save $24</button></div></section>
 <div class="plans"><article><h2>Free</h2><div class="money">$0</div><p>For a first store listing.</p><a class="action" href="../studio/index.html">Start free ↗</a><ul><li>5 design variations</li><li>Editable patterned backgrounds</li><li>Both store previews</li><li>Individual PNG exports</li></ul><a href="#starters">Explore Free designs ↓</a></article>
 <article><h2>Pro</h2><div class="money" aria-live="polite"><span id="amount">$9</span><span> / month</span></div><p id="total">Monthly billing · $108 over 12 months</p><a class="action" href="../studio/index.html?plan=pro">Try Pro preview ↗</a><ul><li>Everything in Free</li><li>Signature design collections</li><li>Batch export across stores and languages</li><li>MCP preview with your own AI plan</li></ul><a href="#compare">Compare features ↓</a></article></div>
 <p class="notice">Sign-in required for Studio. Prices are shown in USD. Billing and MCP are previews. No payment is collected.</p>
 <section id="starters"><small>Included in Free</small><h2>Three looks, fifteen screens.</h2><p>Open a collection to create a new sample project. In Background studio, adjust one screen or apply a palette to the set.</p><div class="starters">'''+starters+'''</div></section><section id="compare"><h2>Compare the plans</h2><table><thead><tr><th>Feature</th><th>Free</th><th>Pro preview</th></tr></thead><tbody>'''+''.join(f'<tr><th scope="row">{name}</th><td>{one}</td><td>{two}</td></tr>' for name,one,two in rows)+'''</tbody></table>
 <aside><h3>How many images will you deliver?</h3><p>Estimate one variation with the same number of screens for every language and store. Review one PNG first, then try a batch for the full set.</p>
 <div class="exportMath"><label>Screens<input id="frames" type="number" min="1" step="1" value="5"></label><label>Languages<input id="languages" type="number" min="1" step="1" value="3"></label><label>Stores<select id="stores"><option value="1">One store</option><option selected value="2">Both stores</option></select></label><output aria-live="polite">30 images</output></div><a href="screenshot-checklist.html">Check your exports →</a></aside></section>'''
def planner(apps,poster):
 options=''.join(f'<option value="{v[0]}">{v[1]} · {v[2]}</option>' for v in apps.values())
 preview=''.join(f'<div class="draft" data-key="{v[0]}" {"" if i==0 else "hidden"}>'+''.join(poster(k,j) for j in range(5))+'</div>' for i,(k,v) in enumerate(apps.items()))
 return f'''<section class="aiTop"><div><small>FrameKit AI · Local demo</small><h1>Plan your <em>five screens.</em></h1><p>Choose a sample app and a writing style. Take the editable set into FrameKit or copy a brief for your own assistant.</p></div>
 <div class="brief"><label>Example app<select id="appChoice">{options}</select></label><label>Headline style<select id="voice"><option>Short and direct</option><option>Benefit first</option><option>Ask a question</option></select></label>
 <label>Who is the brief for?<input maxlength="80" id="audience" placeholder="e.g. Weekend travelers"></label><a href="#draft" class="action">Review the set ↓</a></div></section>
 <section id="draft"><div class="draftline"><h2 id="draftTitle" aria-live="polite">Riva · Short and direct</h2><a class="action" id="openDraft" href="../landing/index.html?kit=9&amp;screen=1#studio">Edit all five ↗</a></div>{preview}
 <p>These are scripted examples. The audience field customizes the brief below. No provider account, upload or API key is needed.</p>
 <div class="promptbox"><div class="draftline"><label for="briefText">Your prompt</label><button id="copyBrief">Copy prompt</button></div><textarea id="briefText" rows="5" readonly></textarea><output id="copyStatus" role="status"></output></div></section>
 <h2>Review every suggestion</h2><div class="tiles rules"><article><small>01 / Proof</small><h3>Check the claim</h3><p>“Plan each day” fits an itinerary. “Book in seconds” would need a booking flow and evidence for the timing.</p></article><article><small>02 / Order</small><h3>Read the set aloud</h3><p>Keep each frame focused on a different decision. Move the most convincing screen first and drop repeated benefits.</p></article><article><small>03 / Fit</small><h3>Try the longest line</h3><p>Check the headline at thumbnail size, then repeat in the longest translation. Shorten the phrase before shrinking the type.</p><a href="screenshot-localization.html">Compare languages →</a></article></div>
 <aside id="connection"><h2>How would MCP work?</h2><p>Model Context Protocol lets a compatible assistant use tools in another app. The proposed Pro connection would let your client read a selected brief and prepare draft screens. You would review the result and publish it yourself.</p><p>The connection walkthrough is simulated. It does not authorize a provider or send your project anywhere. Provider plans are separate.</p><a href="../landing/index.html#ai">See the permission walkthrough ↗</a></aside>'''
