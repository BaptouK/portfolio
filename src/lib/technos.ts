import {
  siAngular,
  siClaude,
  siDebian,
  siDocker,
  siGit,
  siGitlab,
  siGrafana,
  siLinux,
  siMongodb,
  siMysql,
  siNodedotjs,
  siOpenjdk,
  siPhp,
  siPostgresql,
  siPrometheus,
  siProxmox,
  siReact,
  siRust,
  siSpring,
  siTraefikproxy,
  siTypescript,
  siWireguard,
  type SimpleIcon,
} from "simple-icons";

// The tools of the "Mes technologies" section (exploration 8 of the da repo), shown as one
// run of logos sorted by kind, without theme headings (Baptiste's choice: themed rows were tried
// and dropped). Logos come from Simple Icons (CC0-1.0), read at build time only: no icon code
// reaches the visitor. `name` overrides the Simple Icons title when the brand name is not what a
// reader looks for (OpenJDK for Java, "Traefik Proxy"). Only tools used in a real project:
// PostgreSQL (Netir, sqlx), MySQL (97immo), Prometheus (homelab).
export const TECHNOS: { name: string; icon: SimpleIcon }[] = [
  // Languages
  { name: 'TypeScript', icon: siTypescript },
  { name: 'Rust', icon: siRust },
  { name: 'Java', icon: siOpenjdk },
  { name: 'PHP', icon: siPhp },
  // Front
  { name: 'React', icon: siReact },
  { name: 'Angular', icon: siAngular },
  // Back and data
  { name: 'Node.js', icon: siNodedotjs },
  { name: 'Spring', icon: siSpring },
  { name: 'PostgreSQL', icon: siPostgresql },
  { name: 'MySQL', icon: siMysql },
  { name: 'MongoDB', icon: siMongodb },
  // Infra and monitoring
  { name: 'Docker', icon: siDocker },
  { name: 'Proxmox', icon: siProxmox },
  { name: 'Traefik', icon: siTraefikproxy },
  { name: 'WireGuard', icon: siWireguard },
  { name: 'Debian', icon: siDebian },
  { name: 'Linux', icon: siLinux },
  { name: 'Grafana', icon: siGrafana },
  { name: 'Prometheus', icon: siPrometheus },
  // Tooling
  { name: 'Git', icon: siGit },
  { name: 'GitLab', icon: siGitlab },
  { name: 'Claude', icon: siClaude },
];
