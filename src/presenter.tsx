const notes=[
  {title:'Introduction and incident',cue:'Open Incident and click Align clocks. Let the class compare the two clocks.',speech:[
    'Hi everyone. Today I’m going to show you my project, Decrypt The Truth. It’s a detective game about a missing exam file at a school. I started with a simple question: how can we use a computer network to solve a mystery?',
    'It all began when... Bobur, the exam teacher, noticed that an exam file had been sent from the school server. The file had been stored there before the maintenance window opened. Murodxo’ja, the security officer, shared the badge records.',
    'Little did the investigators know that the two clocks showed different times. Unexpectedly... once we correct the clocks, the two badge scans are only two seconds apart. If the walk takes ninety-five seconds, one person cannot make both scans in two seconds.',
  ]},
  {title:'How I built the network map',cue:'Open Campus map, run the packet trace and point to the switch.',speech:[
    'I built the front-end with React and TypeScript and used Vite to build the site. With help from Codex, I added a clickable map, a timeline, and a notebook. The browser saves our notes and pinned exhibits in local storage.',
    'Here we follow the connection from the media room through the switch to the exam server. An IP address identifies the device on the network. The switch port tells us where it was connected.',
    'The trace looks like a real-time display, but it is a simulation. I used open-source tools and kept the user-interface controls simple.',
  ]},
  {title:'Compare the transfers',cue:'Open Signal desk. Select Compare B017 vs G029, then Verify Digital Signature.',speech:[
    'If we compare the two transfers, we will see that only one carried data out of the exam server. The two transfers had the same size, but they went in different directions. That makes our decision data-driven.',
    'If I were investigating a real case, I would check the network records before trusting my first impression. We need to look into which device sent the file.',
  ]},
  {title:'Unlock the custody record',cue:'Open Cipher lab. Explain the three steps without giving the answers away.',speech:[
    'I split the decoder into three short steps. Each answer reveals the next clue, and the last step unlocks a record we can compare with the signed transfer.',
    'A legacy clock makes the first report misleading. Had it not been for... the second clock, the badge record might have seemed convincing. Umid couldn’t have made both scans himself.',
  ]},
  {title:'Check the interviews',cue:'Open Suspects. Play an interview and show its transcript. Turn on English Focus.',speech:[
    'Not only did I add interviews, but I also gave players records they can use to check each story. Dovud helped check Umid’s timeline. One person sounds self-assured, another is reserved, and a shrewd investigator checks the claim before trusting it.',
    'If the team had trusted the first badge scan, they would have accused the wrong person. I added English Focus so players can check an expression while they read. Meticulous record-keeping matters here because every timestamp needs checking.',
  ]},
  {title:'Invite the class to give a verdict',cue:'Open Verdict. Stop here and let the class pick a suspect and two exhibits.',speech:[
    'Looking back... the hardest part was making the clues clear without giving away the answer. If I hadn’t added the notebook, players would have to rely on their memory now. The notebook lets them revisit the records they have cross-referenced.',
    'In the end, this resulted in... a game where players have to make a decision and defend it with evidence. Which record identifies the computer, and which record tells us who was using it? Let’s see if you can solve the case.',
  ]},
]

export function PresenterNotes({stage,open,toggle}:{stage:number;open:boolean;toggle:()=>void}){
  const note=notes[stage]
  if(!note)return null
  return <section className="instrument board-panel" aria-label="Presenter notes">
    <div className="section-head"><h2>Presenter notes</h2><button className="pin-button" aria-expanded={open} aria-controls="stage-speech" onClick={toggle}>{open?'Hide speech':'Show speech'}</button></div>
    {open&&<div id="stage-speech">
      <h3>{note.title}</h3>
      <p><strong>On screen:</strong> {note.cue}</p>
      <div lang="en" style={{display:'grid',gap:10,marginTop:10,lineHeight:1.65,maxWidth:'75ch'}}>{note.speech.map(paragraph=><p key={paragraph}>{paragraph}</p>)}</div>
    </div>}
  </section>
}
