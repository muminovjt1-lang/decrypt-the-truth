const workbook = 'Solutions Advanced Workbook'
const intro = workbook + ' · Introduction IB, p. 5 (past tenses)'
const verbs = workbook + ' · Unit 1E, p. 12 (phrasal verbs)'
const people = workbook + ' · Unit 1H, p. 15 (personality language)'
const stories = workbook + ' · Unit 2A–2C, pp. 18–20 (stories and investigative journalism)'
const condition = workbook + ' · Unit 2B, p. 19 (conditionals)'
const inversion = workbook + ' · Unit 2D, p. 21 (inversion)'
const compounds = workbook + ' · Unit 2E, p. 22 (related compound formation); project vocabulary'
const project = 'Grade 10 project brief · original application'

type Annotation = { category: string; source: string; meaning: string; tone: string }
export const annotations: Record<string, Annotation> = {}
function add(category: string, source: string, tone: string, items: Record<string, string>) {
  for (const [text, meaning] of Object.entries(items)) annotations[text] = {category,source,tone,meaning}
}

export const zero = 'If the edge relay receives a new flow, it writes a record.'
export const first = 'If we reconcile the clocks, we’ll be able to compare the two scans.'
export const second = 'If I were still on campus, I would be in the debate rehearsal.'
export const third = 'If I had changed the routing policy, the controller would have recorded a write.'
export const mixed = 'If the recorder had failed, Umid would still be our only lead.'
add('Zero conditional', condition, 'grammar', {[zero]:'Present + present expresses how the relay behaves every time.'})
add('First conditional', condition, 'grammar', {[first]:'Present + will describes the likely result of checking the clocks.'})
add('Second conditional', condition, 'grammar', {[second]:'Past subjunctive + would describes Shohruh’s hypothetical present location.'})
add('Third conditional', condition, 'grammar', {[third]:'Past perfect + would have describes a past change that Afzal says never happened.'})
add('Mixed conditional', condition, 'grammar', {[mixed]:'A hypothetical event in the past would change the investigation now.'})
add('Subject–auxiliary inversion', inversion, 'grammar', {
  'Little did they know':'The negative opening places did before the subject and foreshadows a discovery.',
  'Not only did the relay record the flow':'Did precedes the subject after the restrictive opening.',
})
add('Past perfect passive', intro + '; project extension', 'grammar', {'had been sealed':'The sealing occurred before the maintenance window. The actor is left unstated.'})
add('Modal of past deduction', stories + '; project extension', 'grammar', {
  'must have reused':'The reporter draws a strong inference from the two identical displayed timestamps.',
  'couldn’t have crossed':'The short gap makes the journey impossible.',
  'might have picked':'Akobir offers a possibility to account for the adapter.',
})
add('It-cleft', project, 'grammar', {'It was the direction of the traffic that separated the two transfers.':'The sentence singles out the direction as the decisive distinction.'})
add('Storytelling phrase', stories + '; official project wording', 'story', {
  'It all began when...':'Sets up the maintenance window as the initiating event.',
  'Unexpectedly...':'Signals the reversal when the class sees the repeated credential.',
  'In the end, this resulted in...':'Links the team’s checks to the final public account.',
  'Looking back...':'Invites retrospective evaluation of the first theory.',
})
add('Storytelling phrase · inverted third conditional', inversion + '; official project wording', 'story', {
  'Had it not been for...':'Takes the place of “If it had not been for” and introduces a past condition.',
})
add('Phrasal verb', verbs, 'vocab', {
  'look into':'Investigate the suspicious traffic.',
  'account for':'Explain how the gap in the recording arose.',
  'turned out':'Was discovered to be true.',
  'make up':'Invent an account or explanation.',
  'came across':'Found by chance while reviewing the records.',
})
add('Idiom', workbook + ' · Unit 1A and Review Unit 1 (memory)', 'vocab', {
  'rings a bell':'Sounds familiar even though the speaker cannot immediately place it.',
})
add('Personality adjective', people, 'vocab', {
  'punctual':'Arrives on time and keeps to a schedule.',
  'shrewd':'Quick to understand people and situations.',
  'self-assured':'Confident in one’s own ability.',
  'placid':'Usually calm and unruffled.',
  'quick-tempered':'Becomes angry easily.',
  'reserved':'Keeps feelings and opinions private.',
})
add('Technical compound', compounds, 'compound', {
  'data-driven':'Based on records the team can inspect.',
  'front-end':'The portion of the system the operator sees and uses.',
  'real-time':'While the event is happening.',
  'bottleneck':'A point that limits throughput.',
  'troubleshoot':'Find the cause of a fault systematically.',
  'open-source':'Distributed with source code available under a licence.',
  'multi-threading':'Using multiple threads to carry out parts of a program.',
  'user-interface':'The part through which users operate a program, used here as a modifier.',
  'time-stamped':'Marked with the time it was recorded.',
  'fail-safe':'Designed to fall back to a safer state after failure.',
  'cross-referenced':'Compared against records from independent sources.',
  'tamper-proof':'In the supplier’s claim, impossible to alter. The investigation tests that claim.',
})
add('Advanced adjective', project + ' · technical and descriptive vocabulary', 'vocab', {
  'catastrophic':'Severe enough to invalidate the examination process.',
  'groundbreaking':'Introducing an important new approach.',
  'inefficient':'Wasting time or computing resources.',
  'fault-tolerant':'Able to continue operation after a component fails.',
  'seamless':'Working smoothly without interruption.',
  'legacy':'Older technology still in service.',
  'revolutionary':'Claimed to introduce radical change.',
  'state-of-the-art':'Using the most advanced technology currently available.',
  'clandestine':'Done in secret to avoid discovery.',
  'irrefutable':'So well supported that it withstands credible objections.',
  'meticulous':'Careful about every detail.',
})
