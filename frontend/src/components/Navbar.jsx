import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";

const LINKS = [
  { to: "/", label: "Dashboard" },
  { to: "/patients", label: "Patients" },
  { to: "/predict", label: "Predict Risk" },
];

export default function Navbar() {
  const { pathname } = useLocation();
  const [hoveredLink, setHoveredLink] = useState(null);

  const navStyle = {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
    height: "72px",
    background: "linear-gradient(135deg, #1a365d 0%, #2a4a7f 100%)",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0 32px",
    boxShadow: "0 4px 20px rgba(26,54,93,0.4)",
  };

  const logoStyle = {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    textDecoration: "none",
  };

  const logoIconStyle = {
    width: "40px",
    height: "40px",
    background: "linear-gradient(135deg, #38b2ac, #48d1cb)",
    borderRadius: "10px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "20px",
    flexShrink: 0,
    boxShadow: "0 2px 8px rgba(56,178,172,0.4)",
  };

  const logoTextStyle = {
    display: "flex",
    flexDirection: "column",
  };

  const titleStyle = {
    color: "#ffffff",
    fontSize: "18px",
    fontWeight: "700",
    letterSpacing: "0.3px",
    lineHeight: 1.2,
  };

  const subtitleStyle = {
    color: "#90cdf4",
    fontSize: "11px",
    fontWeight: "400",
    letterSpacing: "0.5px",
    textTransform: "uppercase",
  };

  const navLinksStyle = {
    display: "flex",
    alignItems: "center",
    gap: "4px",
  };

  const getLinkStyle = (to) => {
    const isActive = pathname === to;
    const isHovered = hoveredLink === to;
    return {
      padding: "8px 18px",
      borderRadius: "8px",
      color: isActive ? "#ffffff" : isHovered ? "#ffffff" : "#bee3f8",
      fontSize: "14px",
      fontWeight: isActive ? "600" : "500",
      letterSpacing: "0.3px",
      background: isActive
        ? "rgba(56,178,172,0.9)"
        : isHovered
        ? "rgba(255,255,255,0.12)"
        : "transparent",
      transition: "all 0.2s ease",
      borderBottom: isActive ? "2px solid #38b2ac" : "2px solid transparent",
      textDecoration: "none",
      display: "inline-block",
    };
  };

  const badgeStyle = {
    marginLeft: "8px",
    background: "linear-gradient(135deg, #fc8181, #f56565)",
    color: "white",
    fontSize: "10px",
    fontWeight: "700",
    padding: "2px 7px",
    borderRadius: "10px",
    letterSpacing: "0.5px",
    textTransform: "uppercase",
  };

  return (
    <nav style={navStyle}>
      <Link to="/" style={logoStyle}>
        <div style={logoIconStyle}>🏥</div>
        <div style={logoTextStyle}>
          <span style={titleStyle}>ReadmitAI</span>
          <span style={subtitleStyle}>Readmission Risk Predictor</span>
        </div>
      </Link>

      <div style={navLinksStyle}>
        {LINKS.map((link) => (
          <Link
            key={link.to}
            to={link.to}
            style={getLinkStyle(link.to)}
            onMouseEnter={() => setHoveredLink(link.to)}
            onMouseLeave={() => setHoveredLink(null)}
          >
            {link.label}
            {link.to === "/predict" && <span style={badgeStyle}>AI</span>}
          </Link>
        ))}
      </div>
    </nav>
  );
}
