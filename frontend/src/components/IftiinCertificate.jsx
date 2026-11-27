import React from "react";
import { QRCodeSVG } from "qrcode.react";
import logoImg from "../assets/logo-transparent.png";
import signatureImg from "../assets/signature-transparent.png";

const IftiinCertificate = ({ certificate, isPrintMode = false }) => {
  if (!certificate) return null;

  const {
    studentName = "Student Name",
    courseTitle = "Diploma in Web Applications Development",
    issueDate = new Date().toISOString(),
    certificateId = "IFT-2025-000000",
    instructor = "Abdirahman Mohamed Ibrahim",
    skills = [],
    grade = null,
    completionText = "who has successfully completed the diploma requirements",
  } = certificate;

  // Always use the current date dynamically
  const formattedDate = new Date().toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  // Always use iftiinhub.com domain for QR verification
  const verificationUrl = `https://iftiinhub.com/verify-certificate?id=${encodeURIComponent(certificateId)}`;

  // Show the title exactly as the admin entered it (just tidy stray whitespace
  // and drop a leading "Associate" prefix), instead of forcing it into one of
  // a fixed set of hardcoded titles.
  const cleanCourseTitle = (courseTitle || "Diploma in Web Applications Development")
    .replace(/^\s*associate\s*/i, "")
    .trim();

  // Subjects the student took (e.g. Excel, Power BI, SQL, R, Python)
  const subjects = (Array.isArray(skills) ? skills : String(skills || "").split(","))
    .map((s) => String(s).trim())
    .filter(Boolean);
  const MAX_SUBJECTS = 10;
  const shownSubjects = subjects.slice(0, MAX_SUBJECTS);
  const hiddenCount = subjects.length - shownSubjects.length;

  // Shrink very long names / titles so they never overflow the award box
  const nameSize = studentName.length > 34 ? "2.5cqw" : studentName.length > 26 ? "2.9cqw" : "3.3cqw";
  const titleSize = cleanCourseTitle.length > 45 ? "2.4cqw" : cleanCourseTitle.length > 30 ? "2.8cqw" : "3.2cqw";

  // All sizes below use container-query units (cqw = 1% of certificate width),
  // so the certificate scales perfectly on phones, tablets, desktop, print & PDF
  // without anything overlapping or breaking the layout.
  return (
    <div
      id={`certificate-${certificateId}`}
      className={`relative w-full mx-auto aspect-[1.414/1] bg-white text-slate-900 rounded-md sm:rounded-2xl shadow-2xl overflow-hidden selection:bg-amber-200 selection:text-black transition-all duration-200 ${
        isPrintMode ? "print-certificate-page" : ""
      }`}
      style={{
        containerType: "inline-size",
        maxWidth: "min(100%, 840px, calc((100dvh - 110px) * 1.414))",
        boxShadow:
          "0 20px 45px -12px rgba(15, 23, 42, 0.25), 0 0 30px rgba(212, 175, 55, 0.18)",
      }}
    >
      {/* ── BACKGROUND VECTOR ART ── */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none z-0"
        viewBox="0 0 1000 707"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="none"
      >
        <defs>
          {/* Gold polka dots pattern */}
          <pattern
            id="goldDotsPattern"
            x="0"
            y="0"
            width="14"
            height="14"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="3" cy="3" r="1.5" fill="#d4af37" fillOpacity="0.75" />
          </pattern>

          {/* Soft drop shadow for layered curved cards */}
          <filter
            id="cornerCardShadow"
            x="-20%"
            y="-20%"
            width="150%"
            height="150%"
          >
            <feDropShadow
              dx="4"
              dy="6"
              stdDeviation="8"
              floodColor="#000000"
              floodOpacity="0.12"
            />
          </filter>
        </defs>


        {/* ── TOP-LEFT / LEFT ABSTRACT GEOMETRIC CURVES ── */}
        {/* Layer 1: Outermost Gold Dots Shield */}
        <path
          d="M 0,0 L 320,0 C 270,120 220,200 160,270 C 100,340 50,390 0,430 Z"
          fill="url(#goldDotsPattern)"
        />
        <path
          d="M 320,0 C 270,120 220,200 160,270 C 100,340 50,390 0,430"
          fill="none"
          stroke="#d4af37"
          strokeWidth="2.5"
        />

        {/* Layer 2: Middle Slate Curved Shield with Gold Line Edge */}
        <path
          d="M 0,0 L 260,0 C 210,130 170,220 120,300 C 70,380 25,430 0,470 Z"
          fill="#f6f1e3"
          filter="url(#cornerCardShadow)"
        />
        <path
          d="M 260,0 C 210,130 170,220 120,300 C 70,380 25,430 0,470"
          fill="none"
          stroke="#d4af37"
          strokeWidth="2"
        />

        {/* Layer 3: Foreground Smooth Rounded Navy Tongue */}
        <path
          d="M 0,0 L 190,0 C 170,80 180,180 140,280 C 110,360 60,430 0,520 Z"
          fill="#fbf8f0"
          filter="url(#cornerCardShadow)"
        />
        <path
          d="M 190,0 C 170,80 180,180 140,280 C 110,360 60,430 0,520"
          fill="none"
          stroke="#eab308"
          strokeWidth="1.5"
          strokeOpacity="0.7"
        />

        {/* Layer 4: Deep Front Slate Organic Wave (extends down left) */}
        <path
          d="M 0,80 C 40,80 80,140 85,220 C 90,320 40,430 0,580 Z"
          fill="#f3ecd8"
          filter="url(#cornerCardShadow)"
        />
        <path
          d="M 0,80 C 40,80 80,140 85,220 C 90,320 40,430 0,580"
          fill="none"
          stroke="#f59e0b"
          strokeWidth="1.5"
          strokeOpacity="0.5"
        />

        {/* ── BOTTOM-RIGHT ABSTRACT GEOMETRIC CURVES ── */}
        {/* Layer 1: Dot Matrix Rising Curve */}
        <path
          d="M 1000,707 L 730,707 C 780,660 840,610 890,550 C 940,490 970,440 1000,410 Z"
          fill="url(#goldDotsPattern)"
        />
        <path
          d="M 730,707 C 780,660 840,610 890,550 C 940,490 970,440 1000,410"
          fill="none"
          stroke="#d4af37"
          strokeWidth="2.5"
        />

        {/* Layer 2: Foreground Slate Card with Gold Trim */}
        <path
          d="M 1000,707 L 790,707 C 830,660 880,620 920,570 C 960,520 985,480 1000,460 Z"
          fill="#fbf8f0"
          filter="url(#cornerCardShadow)"
        />
        <path
          d="M 790,707 C 830,660 880,620 920,570 C 960,520 985,480 1000,460"
          fill="none"
          stroke="#d4af37"
          strokeWidth="2"
        />
        {/* Complete rounded gold frame - drawn LAST so it sits on top of the
            corner art and stays visible on all four sides */}
        <rect
          x="22"
          y="22"
          width="956"
          height="663"
          rx="22"
          ry="22"
          fill="none"
          stroke="#d4af37"
          strokeWidth="3"
        />
        <rect
          x="30"
          y="30"
          width="940"
          height="647"
          rx="16"
          ry="16"
          fill="none"
          stroke="#d4af37"
          strokeWidth="1"
          strokeOpacity="0.7"
        />
      </svg>

      {/* ── CONTENT LAYER (sized with cqw so it scales with the certificate) ── */}
      <div
        className="absolute inset-0 z-10 flex flex-col justify-between"
        style={{ padding: "3.4cqw 4.6cqw 3.2cqw" }}
      >
        {/* ── TOP SECTION: TITLES & CIRCULAR LOGO BADGE ── */}
        <div className="flex items-start justify-between">
          {/* Left Spacer to balance top right badge */}
          <div className="shrink-0" style={{ width: "8cqw" }}></div>

          {/* Center: IFTIIN HUB + cursive certificate */}
          <div className="text-center flex-1">
            <h1
              className="font-black text-slate-900 uppercase font-sans"
              style={{ fontSize: "5.2cqw", letterSpacing: "0.14em", lineHeight: 1.1 }}
            >
              IFTIIN HUB
            </h1>
            <div
              className="text-amber-600 italic tracking-wide lowercase select-none"
              style={{
                fontSize: "3.6cqw",
                lineHeight: 1.1,
                marginTop: "-0.4cqw",
                fontFamily:
                  "'Dancing Script', 'Caveat', 'Brush Script MT', 'Great Vibes', cursive",
              }}
            >
              certificate
            </div>
          </div>

          {/* Top-Right: Circular Golden Logo Badge */}
          <div className="shrink-0" style={{ width: "8cqw" }}>
            <div
              className="rounded-full bg-gradient-to-br from-amber-300 via-amber-400 to-amber-500 border-amber-300 shadow-xl flex items-center justify-center"
              style={{ width: "8cqw", height: "8cqw", padding: "0.55cqw", borderWidth: "0.2cqw" }}
            >
              <div
                className="w-full h-full rounded-full bg-white flex items-center justify-center shadow-inner"
                style={{ padding: "0.5cqw" }}
              >
                <img
                  src={logoImg}
                  alt="IftiinHub Logo"
                  className="w-full h-full object-contain"
                />
              </div>
            </div>
          </div>
        </div>

        {/* ── MIDDLE SECTION: DIPLOMA AWARD BOX ── */}
        <div className="mx-auto w-full" style={{ maxWidth: "74cqw" }}>
          <div
            className="border border-amber-500 bg-white/85 text-center"
            style={{ padding: "1.5cqw 2.6cqw", borderRadius: "1.4cqw" }}
          >
            {/* Authority Line */}
            <p
              className="text-slate-600 uppercase font-semibold"
              style={{ fontSize: "1.2cqw", letterSpacing: "0.12em", marginBottom: "0.5cqw" }}
            >
              By the Authority of Academic Board of Iftiinhub
            </p>

            {/* Diploma Title */}
            <h2
              className="font-bold text-amber-600 tracking-wide"
              style={{ fontSize: titleSize, lineHeight: 1.15, marginBottom: "0.4cqw" }}
            >
              {cleanCourseTitle}
            </h2>

            {/* Award Text */}
            <p className="text-slate-700" style={{ fontSize: "1.45cqw", marginBottom: "0.3cqw" }}>
              has been awarded to
            </p>

            {/* Recipient Name */}
            <p
              className="font-black uppercase tracking-wider text-amber-700 font-serif"
              style={{ fontSize: nameSize, lineHeight: 1.15, marginBottom: "0.4cqw" }}
            >
              {studentName}
            </p>

            {/* Completion Statement */}
            <p className="text-slate-700" style={{ fontSize: "1.25cqw", lineHeight: 1.35, marginBottom: "0.6cqw" }}>
              {completionText}
            </p>

            {/* Subjects Covered */}
            {shownSubjects.length > 0 && (
              <div style={{ marginBottom: "0.8cqw" }}>
                <div
                  className="flex items-center justify-center text-amber-700 uppercase font-bold"
                  style={{ fontSize: "1cqw", letterSpacing: "0.18em", gap: "0.8cqw", marginBottom: "0.5cqw" }}
                >
                  <span className="bg-amber-500/70" style={{ height: "1px", width: "5cqw" }}></span>
                  Subjects Covered
                  <span className="bg-amber-500/70" style={{ height: "1px", width: "5cqw" }}></span>
                </div>
                <div className="flex flex-wrap items-center justify-center" style={{ gap: "0.6cqw" }}>
                  {shownSubjects.map((subject, idx) => (
                    <span
                      key={`${subject}-${idx}`}
                      className="rounded-full border border-amber-500 bg-amber-50 text-amber-800 font-semibold whitespace-nowrap"
                      style={{ fontSize: "1.2cqw", lineHeight: 1.2, padding: "0.3cqw 1.1cqw" }}
                    >
                      {subject}
                    </span>
                  ))}
                  {hiddenCount > 0 && (
                    <span
                      className="rounded-full border border-slate-300 text-slate-600 font-semibold whitespace-nowrap"
                      style={{ fontSize: "1.2cqw", lineHeight: 1.2, padding: "0.3cqw 1.1cqw" }}
                    >
                      +{hiddenCount} more
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Approval Line */}
            <p className="text-slate-500" style={{ fontSize: "1.15cqw" }}>
              The degree was approved by the Academic Board on {formattedDate}
            </p>
          </div>
        </div>

        {/* ── BOTTOM SECTION: DATE, QR CODE & CEO SIGNATURE ── */}
        <div className="grid grid-cols-3 items-end" style={{ gap: "2cqw", padding: "0 2cqw" }}>
          {/* Left: Date & Certificate ID */}
          <div className="text-center flex flex-col items-center justify-end">
            <div
              className="font-bold text-amber-700 tracking-wide whitespace-nowrap"
              style={{ fontSize: "1.5cqw", paddingBottom: "0.3cqw" }}
            >
              {formattedDate}
            </div>
            <div
              className="border-amber-400"
              style={{ width: "17cqw", borderBottomWidth: "0.2cqw", marginBottom: "0.4cqw" }}
            ></div>
            <span className="font-bold text-slate-900 tracking-wider leading-none" style={{ fontSize: "1.5cqw" }}>
              Date
            </span>
            <span
              className="font-mono text-slate-500 tracking-wider whitespace-nowrap"
              style={{ fontSize: "1cqw", marginTop: "0.4cqw" }}
            >
              Cert No: {certificateId}
            </span>
          </div>

          {/* Center: QR Code with "SCAN ME" */}
          <div className="flex flex-col items-center justify-center">
            <div
              className="bg-white shadow-md border border-amber-500 transform hover:scale-105 transition-transform duration-200"
              style={{ padding: "0.5cqw", borderRadius: "0.8cqw" }}
            >
              <QRCodeSVG
                value={verificationUrl}
                size={128}
                level="H"
                includeMargin={false}
                style={{ width: "6.8cqw", height: "6.8cqw", display: "block" }}
              />
            </div>
            <div
              className="rounded bg-white border border-amber-500 font-mono font-black text-amber-700 uppercase tracking-wider"
              style={{ fontSize: "0.9cqw", padding: "0.15cqw 0.7cqw", marginTop: "0.5cqw" }}
            >
              SCAN ME
            </div>
          </div>

          {/* Right: CEO Official Signature */}
          <div className="text-center flex flex-col items-center justify-end">
            <div className="flex items-end justify-center select-none" style={{ height: "4.4cqw", paddingBottom: "0.2cqw" }}>
              <img
                src={signatureImg}
                alt="Official Signature"
                className="w-auto object-contain invert"
                style={{ height: "4cqw" }}
              />
            </div>
            <div
              className="border-amber-400"
              style={{ width: "17cqw", borderBottomWidth: "0.2cqw", marginBottom: "0.4cqw" }}
            ></div>
            <span className="text-slate-600 font-semibold tracking-wide block leading-none" style={{ fontSize: "1.2cqw" }}>
              Chief Executive Officer
            </span>
            <span
              className="font-bold text-amber-700 tracking-wide block whitespace-nowrap"
              style={{ fontSize: "1.45cqw", marginTop: "0.3cqw" }}
            >
              Abdirahman Mohamed Ibrahim
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IftiinCertificate;
