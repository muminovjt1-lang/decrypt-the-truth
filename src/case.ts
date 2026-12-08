export const stages = [
  ['Incident & timeline', 'Establish the sequence'],
  ['Network topology', 'Trace the traffic'],
  ['Terminal', 'Examine the raw records'],
  ['Forensics lab', 'Decode the recovered note'],
  ['Suspect dossiers', 'Test competing accounts'],
  ['Evidence & verdict', 'Present your findings'],
] as const

export const timeline = [
  ['19:40:00','CHANGE','CHG-71 opens the scheduled maintenance window.','Window'],
  ['19:41:02','SWITCH','Leo starts a read-only diagnostic on SW-CORE.','Routine'],
  ['19:41:16','CAM-02','Auditorium camera stops streaming.','Disruption'],
  ['19:41:54','RFID','Credential EV-14 accepted at the media lab.','Unverified'],
  ['19:42:09','DHCP','Media lease 10.20.0.44 renewed on port M-07.','Review'],
  ['19:42:18','EXAM-01','Bundle accessed under job B017 during maintenance.','Critical'],
  ['19:42:24','EDGE','Exam traffic reaches the external relay.','Critical'],
  ['19:42:31','AUTH','Handoff line names EV-14 and reports 19:41:54Z.','Unverified'],
  ['19:42:47','NTP','Badge reader clock comparison recorded in syslog.','Review'],
  ['19:45:00','CHANGE','Maintenance window closes.','Window'],
] as const

export const suspects = [
  {name:'Ethan Vale',role:'Media Coordinator', traits:'punctual, resourceful', vlan:20, ip:'10.20.0.14',mac:'02:17:20:00:00:14',port:'M-03', alibi:'“I was taking over at the sound desk. The camera had already gone dark when the stage manager handed me the cue sheet.”', motive:'Had promised a sponsor early coverage and feared losing the sponsorship.', check:'An independent recorder captured his live response at 19:42:15. The stage manager countersigned the cue sheet at 19:42:16. EV-14 was also witnessed in use at the auditorium compound gate at 19:42:12Z, at least 95 seconds away from the media lab.'},
  {name:'Maya Chen',role:'Lead Student Editor',traits:'shrewd, outspoken',vlan:10,ip:'10.10.0.22',mac:'02:17:10:00:00:22',port:'S-12',alibi:'“I was uploading the late edition. The publishing key was mine. You can ask the editor.”',motive:'Wanted to expose favouritism in the Olympiad selection process.',check:'Her unauthorized SSH key was for the publishing host. The key fingerprint is absent from exam authentication, and a signed CMS receipt places her upload on S-12 at 19:42:21.'},
  {name:'Leo Grant',role:'Junior Network Admin',traits:'meticulous, self-assured',vlan:20,ip:'10.20.0.31',mac:'02:17:20:00:00:31',port:'MGMT-01',alibi:'“I ran diagnostics on the trunk. If I had changed the routing policy, the controller would have recorded a write.”',motive:'Wanted the legacy switch replaced before it failed under his watch.',check:'The controller confirms read-only diagnostics on MGMT-01. CHG-71 was pre-approved, and its scoped allowance was already active before Leo connected.'},
  {name:'Noor Rahman',role:'Debate Team Captain',traits:'placid, perceptive',vlan:10,ip:'10.10.0.45',mac:'02:17:10:00:00:45',port:'LIB-02',alibi:'“I packed up early. If I were still on campus, I would be in the debate rehearsal.”',motive:'Felt the team had been overlooked for a practice slot.',check:'Wireless inventory saw her genuine laptop leave LIB-02 at 19:40:58. Its MAC reappeared on wired M-07 while the switch still held client ID RBT-7 there. Her device ID and lease never moved.'},
  {name:'Tariq Alimov',role:'Robotics & Hardware Lead',traits:'quick-tempered, guarded',vlan:20,ip:'10.20.0.44',mac:'02:17:20:00:00:44',port:'M-07',alibi:'“I signed out the capture adapter, then left it by the bench. Someone might have picked it up.”',motive:'A draft appeal shows he wanted proof that an exam deadline had been moved after his team missed it.',check:'The independent bench kiosk records a fingerprint-verified sign-out for the non-exportable RBT-7 key at 19:41:47, Tariq’s matching touch for prompt K91 at 19:42:17, and return at 19:43:03. The key signed the manifest associated with the job.'},
  {name:'Elena Rostova',role:'External Olympiad Proctor',traits:'reserved, conscientious',vlan:30,ip:'10.30.0.19',mac:'02:17:30:00:00:19',port:'GUEST-AP',alibi:'“I joined just after 19:42. My tablet said so. I was picking up the new timetable.”',motive:'Had challenged the school’s handling of exam copies and wanted evidence for her report.',check:'Her tablet ran 72 seconds ahead. The controller shows 19:41:06Z. A 13,824-byte transfer on her session was an inbound timetable download from the guest portal, with a different flow ID.'},
] as const

export const nodes = [
  {id:'EDGE-01',role:'Core router',ip:'10.0.0.1',mac:'02:17:00:00:00:01',ports:'443/tcp · administration',note:'Edge sees B017 leave EXAM-01 for 203.0.113.77 at 19:42:24Z.'},
  {id:'SW-CORE',role:'Layer-3 switch',ip:'10.0.0.2',mac:'02:17:00:00:00:02',ports:'443/tcp · management',note:'Trunks carry VLANs 10, 20, 30 and 99. M-07 retains lease client ID RBT-7 through a MAC change.'},
  {id:'VLAN 10',role:'Student',ip:'10.10.0.1/24',mac:'02:17:00:00:00:10',ports:'53/udp · DNS via gateway',note:'Maya’s publishing session and Noor’s last campus association originate here.'},
  {id:'VLAN 20',role:'Media',ip:'10.20.0.1/24',mac:'02:17:00:00:00:20',ports:'443/tcp · maintenance proxy',note:'CHG-71 allowed the session from M-07 to EXAM-01 during the window.'},
  {id:'VLAN 30',role:'Guest',ip:'10.30.0.1/24',mac:'02:17:00:00:00:30',ports:'443/tcp · guest portal',note:'Guest ACL denies VLAN 99. A download here happens to match the stolen bundle size.'},
  {id:'VLAN 99',role:'Restricted',ip:'10.99.0.1/24',mac:'02:17:00:00:00:99',ports:'443/tcp · scoped access',note:'Cross-VLAN access requires an approved maintenance session.'},
  {id:'EXAM-01',role:'Restricted exam server',ip:'10.99.0.17',mac:'02:17:99:00:00:17',ports:'443/tcp · job service',note:'Job B017 reads the exams and sends 13,824 application bytes to the relay.'},
] as const

export const evidence = [
  {id:'clock',name:'Badge reader clock',source:'Stage 1 · clock calibration',detail:'Reader M-LAB is 20 seconds slow. 19:41:54 on that reader is 19:42:14Z.'},
  {id:'route',name:'Maintenance route M-07',source:'Stage 2 · VLAN 20',detail:'The approved window permits M-07 into VLAN 99. Guest traffic cannot make that crossing.'},
  {id:'signature',name:'B017 capture + signed manifest',source:'Stage 3 · pcap.txt + auth.log',detail:'The 4,096 + 4,096 + 4,096 + 1,536 byte stream identifies B017. Its signed manifest binds the same job and byte count to RBT-7 on M-07.'},
  {id:'forgery',name:'Decoded handoff correction',source:'Stage 4 · recovered note',detail:'The hex field is a +20-second correction for M-LAB. The purported UTC handoff attributed to EV-14 reused the uncorrected local time.'},
  {id:'badge',name:'EV-14 conflicting scans',source:'Stage 5 · access + witnesses',detail:'Two readers logged the same badge two seconds apart at locations 95 seconds away. Independent audio and a witnessed cue sheet place Ethan in the auditorium. A circuit log places the CCTV outage on the scheduled lighting transfer.'},
  {id:'custody',name:'RBT-7 verified custody',source:'Stage 5 · Tariq’s dossier',detail:'Tariq checked out the RBT-7 key and personally authorized its signing prompt during B017. The key stayed in his custody until 19:43:03.'},
] as const
export type EvidenceId = typeof evidence[number]['id']

export const files: Record<string,string> = {
  'syslog': `19:41:02Z SW-CORE actor=leo operation=diag mode=read-only
19:41:16Z CAM-02 power=down source=auditorium circuit=A2 event=scheduled-lighting-transfer
19:42:09Z DHCP vlan=20 port=M-07 ip=10.20.0.44 client=RBT-7 mac=02:17:20:00:00:44
19:42:12Z ACCESS gate=AUD badge=EV-14 source=clock-synced
19:41:54  ACCESS gate=M-LAB badge=EV-14 source=local-clock
19:42:13Z ARP port=M-07 ip=10.20.0.44 mac=02:17:10:00:00:45 client=RBT-7
19:42:47Z NTP reader=M-LAB sample_local=19:42:27 server_utc=19:42:47`,
  'auth.log': `19:41:47Z KIOSK RBT-7 checkout biometric_match=TA attestation=valid
19:42:17Z KIOSK RBT-7 physical-presence biometric_match=TA attestation=valid nonce=K91
19:42:18Z EXAM-01 job=B017 source=10.20.0.44 port=M-07
19:42:24Z AUDIT job=B017 key=RBT-7 nonce=K91 payload=13824 signature=valid
19:42:31Z LOCAL handoff=EV-14 claimed_utc=19:41:54 signature=invalid
19:43:03Z KIOSK RBT-7 returned attestation=valid`,
  'firewall.rules': `CHG-71 19:40–19:45Z permit media maintenance proxy M-07 → EXAM-01:443
EXAM-01 → case relay 203.0.113.77:443 logged by EDGE-01
VLAN 30 → VLAN 99 deny
VLAN 10 → VLAN 99 deny`,
  'pcap.txt': `UTC       FLOW   FROM → TO                          APPLICATION BYTES
19:42:18  B017   M-07 → EXAM-01                      control
19:42:21  B017   EXAM-01 → 203.0.113.77             4096
19:42:22  B017   EXAM-01 → 203.0.113.77             4096
19:42:23  B017   EXAM-01 → 203.0.113.77             4096
19:42:24  B017   EXAM-01 → 203.0.113.77             1536
19:42:24  G029   GUEST-PORTAL → 10.30.0.19         13824
Byte counts are reassembled application chunks from the offline exhibit.`,
  'note.b64': 'RVJDWU5MIFdCTz1PMDE3IEVSTlFSRT1aLVlOTyBCU1NGUkc9MGsxNA==',
}

export const cipherNames = ['Base64 envelope','ROT13 message','Hex clock correction']
export const cipherHints = ['Decode the Base64 envelope to find the second ciphertext.','Rotate letters by 13 places. Leave digits, separators and spacing intact.','Convert the hexadecimal suffix to decimal. The reference clock is ahead of the reader.']
export const decrypt = (step: number, source: string) => {
  try {
    const input = source.trim()
    if (step === 0) return atob(input)
    if (step === 1) return input.replace(/[a-z]/gi, (letter) => {
      const base = letter <= 'Z' ? 65 : 97
      return String.fromCharCode(base + (letter.charCodeAt(0) - base + 13) % 26)
    })
    if (step === 2 && /^0x[0-9a-f]{1,8}$/i.test(input)) return '+' + Number(input) + ' seconds'
  } catch {
    return null
  }
  return null
}

export const expected = [
  'ERCYNL WBO=O017 ERNQRE=Z-YNO BSSFRG=0k14',
  'REPLAY JOB=B017 READER=M-LAB OFFSET=0x14',
  '+20 seconds',
]
