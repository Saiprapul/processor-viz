import { NavLink } from 'react-router-dom';

const sections = [
  { heading: 'Fundamentals', links: [
    { to: '/bits', label: 'Bits', num: '01' },
    { to: '/gates', label: 'Gates', num: '02' },
    { to: '/adders', label: 'Adders', num: '03' },
    { to: '/alu', label: 'ALU', num: '04' },
  ]},
  { heading: 'Explore', links: [
    { to: '/addition', label: 'Addition Lab', num: '05' },
    { to: '/chip', label: 'Inside a Chip', num: '06' },
    { to: '/cpu-gpu', label: 'CPU vs GPU', num: '07' },
    { to: '/program', label: 'Program Exec', num: '08' },
    { to: '/code-journey', label: 'Code Journey', num: '09' },
  ]},
];

export function NavSidebar() {
  return (
    <nav className="nav-sidebar">
      <div className="nav-brand">
        <div className="nav-logo">
          <svg width="24" height="24" viewBox="0 0 32 32">
            <rect width="32" height="32" rx="6" fill="#111" />
            <circle cx="16" cy="16" r="6" fill="none" stroke="#38bdf8" strokeWidth="2" />
            <circle cx="16" cy="16" r="2" fill="#38bdf8" />
          </svg>
        </div>
        <span className="nav-title">Processor Viz</span>
      </div>
      <div className="nav-links">
        {sections.map((section) => (
          <div key={section.heading} className="nav-section">
            <span className="nav-section-heading">{section.heading}</span>
            {section.links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `nav-link ${isActive ? 'nav-link-active' : ''}`
                }
              >
                <span className="nav-num">{link.num}</span>
                <span className="nav-label">{link.label}</span>
              </NavLink>
            ))}
          </div>
        ))}
      </div>
      <div className="nav-footer">
        <span className="nav-footer-text">Interactive CPU Explorer</span>
      </div>
    </nav>
  );
}
