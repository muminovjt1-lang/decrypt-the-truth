import { decrypt, files, nodes, suspects } from './case'

export const commandHelp = [
  'ls                          List archived exhibits',
  'cat <file>                  Read an exhibit',
  'logs [file]                 Read the syslog or named exhibit',
  'grep <literal> <file>        Find matching lines (quotes allow spaces)',
  'ping <host>                 Replay recorded reachability',
  'traceroute <host>           Replay recorded path',
  'nmap <host>                 Show recorded service inventory',
  'arp -a                      Compare recorded neighbor observations',
  'decode <base64|rot13|hex> <text>',
  'clear                       Clear the console',
].join('\n')

export function execute(input: string): string {
  const match = /^(\S+)(?:\s+(.*))?$/s.exec(input.trim())
  if (!match) return ''
  const [,command,args = ''] = match
  const getFile = (name: string) => Object.hasOwn(files,name) ? files[name] : 'Exhibit unavailable. Enter ls to list filenames.'
  switch (command.toLowerCase()) {
    case 'help': return commandHelp
    case 'ls': return Object.keys(files).join('   ')
    case 'logs': return getFile(args || 'syslog')
    case 'cat': return args ? getFile(args) : 'Usage: cat <file>'
    case 'grep': {
      const query = /^(?:"([^"]+)"|'([^']+)'|(\S+))\s+(\S+)$/.exec(args)
      if (!query) return 'Usage: grep <literal> <file>'
      const filename = query[4]
      if (!Object.hasOwn(files, filename)) return getFile(filename)
      const needle = query[1] ?? query[2] ?? query[3]
      return files[filename].split('\n').filter(line => line.includes(needle)).join('\n') || '(no matching lines)'
    }
    case 'arp': return args === '-a' ? '19:42:09  10.20.0.44  02:17:20:00:00:44  M-07  DHCP client RBT-7\n19:42:13  10.20.0.44  02:17:10:00:00:45  M-07  ARP observation' : 'Usage: arp -a'
    case 'decode': {
      const [method, ...parts] = args.split(/\s+/)
      return decrypt(['base64','rot13','hex'].indexOf(method),parts.join(' ')) ?? 'Usage: decode <base64|rot13|hex> <text>'
    }
    case 'ping':
    case 'traceroute':
    case 'nmap': {
      const target = [...nodes,...suspects.map(s => ({id:s.port,ip:s.ip,ports:'No inbound service observed'}))]
        .find(node => node.id.toLowerCase() === args.toLowerCase() || node.ip.split('/')[0] === args)
      if (!target) return 'No capture for this host. Use a node name or address from Network topology.'
      const restricted = target.id === 'EXAM-01' || target.id === 'VLAN 99'
      if (command === 'ping') return restricted ? 'CHG-71 capture · ICMP filtered. HTTPS job traffic was recorded.' : `Capture replay · ${target.ip} replied · 1.8 ms`
      if (command === 'traceroute') return restricted ? `Recorded path · M-07 → SW-CORE → VLAN 99 → ${target.id}` : `Recorded path · SW-CORE → ${target.id}`
      return `Service inventory · ${target.id}\n${target.ports}`
    }
    default: return 'Command unavailable in the exhibit console. Enter help.'
  }
}
