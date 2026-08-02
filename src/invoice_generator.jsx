import { useState, useRef, useCallback } from "react";

const defaultCompany = {
  name: "All Native Design",
  tagline: "Creative Designs, Real Impact",
  phone1: "077 0271 399",
  phone2: "076 8943 225",
  email: "preveenoshadha@gmail.com",
  address: "238/04/A Welegewaththa, Pelawatta",
  logo: null,
};

const defaultBilling = {
  name: "T H D Perera",
  bank: "Hatton National Bank",
  account: "003020549726",
};

const defaultInvoice = {
  number: "IN0001",
  date: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric" }).split("/").join("/"),
  customer: {
    name: "",
    address: "",
    city: "",
  },
  items: [
    {
      id: 1,
      description: "Facebook Boosting (One Post Boost for 5 Days)\nUSD 10\n\nName: \nMobile No.: \nBusiness: ",
      charge: "",
    },
  ],
  discount: "",
  signature: "",
  seal: null,
};

export default function InvoiceGenerator() {
  const [company, setCompany] = useState(defaultCompany);
  const [billing, setBilling] = useState(defaultBilling);
  const [invoice, setInvoice] = useState(defaultInvoice);
  const [logoHeight, setLogoHeight] = useState(110);
  const [activeTab, setActiveTab] = useState("edit");
  const [docType, setDocType] = useState("invoice"); // "invoice" | "quotation"
  const logoInputRef = useRef();
  const sigInputRef = useRef();
  const sealInputRef = useRef();

  const handleSealUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setInvoice((inv) => ({ ...inv, seal: ev.target.result }));
    reader.readAsDataURL(file);
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setCompany((c) => ({ ...c, logo: ev.target.result }));
    reader.readAsDataURL(file);
  };

  const handleSigUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setInvoice((inv) => ({ ...inv, signature: ev.target.result }));
    reader.readAsDataURL(file);
  };

  const addItem = () => {
    setInvoice((inv) => ({
      ...inv,
      items: [...inv.items, { id: Date.now(), description: "", charge: "" }],
    }));
  };

  const removeItem = (id) => {
    setInvoice((inv) => ({ ...inv, items: inv.items.filter((i) => i.id !== id) }));
  };

  const updateItem = (id, field, value) => {
    setInvoice((inv) => ({
      ...inv,
      items: inv.items.map((i) => (i.id === id ? { ...i, [field]: value } : i)),
    }));
  };

  const subtotal = invoice.items.reduce((sum, i) => sum + (parseFloat(i.charge) || 0), 0);
  const discount = parseFloat(invoice.discount) || 0;
  const total = subtotal - discount;

  const fmt = (n) =>
    n.toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const todayFormatted = new Date().toLocaleDateString("en-GB").split("/").join("/");

  // Wraps every run of digits (and phone-style groups like +94, 077-1234567) in a
  // Noto Serif span, so numbers inside normal text automatically get the number font.
  const numFont = (text) => {
    if (!text) return text;
    const parts = String(text).split(/(\d[\d\s\-\/]*\d|\d)/g);
    return parts.map((part, i) =>
      /\d/.test(part) ? (
        <span key={i} className="inv-num">{part}</span>
      ) : (
        part
      )
    );
  };

  const handlePrint = () => {
    window.print();
  };

  const PrintPreview = ({ lh = logoHeight }) => (
    <div className="invoice-print">
      {/* Header */}
      <div className="inv-header">
        <div className="inv-logo-area">
          {company.logo ? (
            <img src={company.logo} alt="Logo" className="inv-logo-img" style={{ height: lh, width: "auto", maxWidth: lh * 1.6 }} />
          ) : (
            <div className="inv-logo-placeholder">
              <span>{company.name.split(" ").map(w => w[0]).join("").slice(0, 2)}</span>
            </div>
          )}
        </div>
        <div className="inv-company-info">
          <h1 className="inv-company-name">{company.name}</h1>
          {company.phone1 && <p>📞 {numFont(company.phone1)}{company.phone2 ? <> / {numFont(company.phone2)}</> : ""}</p>}
          {company.email && <p>✉ {company.email}</p>}
          {company.address && <p>📍 {numFont(company.address)}</p>}
        </div>
      </div>

      <div className="inv-divider"></div>

      <h2 className="inv-title">{docType === "quotation" ? "Quotation" : "Invoice"}</h2>

      {/* Customer + Meta */}
      <div className="inv-meta-row">
        <div className="inv-customer">
          <p className="inv-label">CUSTOMER</p>
          <p style={{ margin: 0 }}>{invoice.customer.name}</p>
          {invoice.customer.address && <p style={{ margin: 0 }}>{invoice.customer.address}</p>}
          {invoice.customer.city && <p style={{ margin: 0 }}>{invoice.customer.city}</p>}
        </div>
        <div className="inv-dates">
          <p><strong>Date:</strong> <span className="inv-num">{invoice.date}</span></p>
          <p><strong>{docType === "quotation" ? "Quotation No:" : "Invoice No:"}</strong> <span className="inv-num">{invoice.number}</span></p>
        </div>
      </div>

      {/* Items Table */}
      <table className="inv-table">
        <thead>
          <tr>
            <th>DESCRIPTION</th>
            <th>CHARGE (RS)</th>
          </tr>
        </thead>
        <tbody>
          {invoice.items.map((item) => (
            <tr key={item.id}>
              <td style={{ whiteSpace: "pre-wrap" }}>
                {item.description.split("\n").map((line, li, arr) => (
                  <span key={li}>
                    {numFont(line)}
                    {li < arr.length - 1 && "\n"}
                  </span>
                ))}
              </td>
              <td className="inv-amount">{item.charge ? fmt(parseFloat(item.charge) || 0) : ""}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Totals + Bank */}
      <div className="inv-footer-row">
        <div className="inv-bank">
          {docType === "quotation" ? (
            <>
              <p className="inv-label" style={{ marginBottom: 6 }}>Prepared By</p>
              <p><strong>{company.name}</strong></p>
              {company.phone1 && <p>📞 {numFont(company.phone1)}</p>}
              {company.address && <p>📍 {numFont(company.address)}</p>}
            </>
          ) : (
            <>
              <p>Please make the payment to below mentioned Account</p>
              <p><strong>Name:</strong> {billing.name}</p>
              <p><strong>Bank:</strong> {billing.bank}</p>
              <p><strong>Account No:</strong> <span className="inv-num">{billing.account}</span></p>
            </>
          )}
        </div>
        <div className="inv-totals">
          <div className="inv-total-row">
            <span>SUBTOTAL:</span>
            <span>{fmt(subtotal)}</span>
          </div>
          <div className="inv-total-row">
            <span>DISCOUNT:</span>
            <span>{discount > 0 ? fmt(discount) : "-"}</span>
          </div>
          <div className="inv-total-row inv-total-final">
            <span>TOTAL:</span>
            <span>RS. {fmt(total)}</span>
          </div>
        </div>
      </div>

      {docType !== "quotation" && <p className="inv-thankyou">THANK YOU FOR YOUR BUSINESS!</p>}

      {/* Signature row — centered, two boxes: Signature | Date signed */}
      <div className="inv-sig-row">
        {/* Signature box - centered */}
        <div className="inv-sig-box">
          <div className="inv-sig-img-wrap">
            {invoice.signature
              ? <img src={invoice.signature} alt="Signature" className="inv-sig-img" />
              : <div style={{ height: 65 }}></div>
            }
          </div>
          <div className="inv-sig-line"></div>
          <p className="inv-sig-label">{docType === "quotation" ? "Authorized Signature:" : "Signature"}</p>
        </div>

        {/* Date signed box — date ABOVE line, "Date signed" label BELOW line */}
        <div className="inv-sig-box">
          <p className="inv-date-value">{invoice.date}</p>
          <div className="inv-sig-line"></div>
          <p className="inv-date-signed-label">Date signed</p>
        </div>
      </div>

      {/* Footer — centered, SME Booster style */}
      <div className="inv-bottom-footer">
        <p className="inv-footer-name"><strong>{company.name}</strong></p>
        <p className="inv-footer-detail">{numFont("238/04/A Welegewaththa, Pelawatta")}</p>
        <p className="inv-footer-detail">{numFont("(+94) 777 852755")}</p>
        <p className="inv-footer-detail">preveenoshadha@gmail.com</p>
      </div>
    </div>
  );

  return (
    <div>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Noto+Serif:wght@400;600;700&family=Playfair+Display:wght@400;700&display=swap');
        * { box-sizing: border-box; }
        body { font-family: 'Segoe UI', Arial, sans-serif; margin: 0; background: #f0f2f5; }

        .app-wrap { max-width: 1100px; margin: 0 auto; padding: 20px; }

        .app-header {
          background: #1a1a2e;
          color: #f0c040;
          padding: 16px 24px;
          border-radius: 10px 10px 0 0;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .app-header h1 { margin: 0; font-size: 20px; letter-spacing: 1px; }
        .app-header p { margin: 0; font-size: 12px; color: #aaa; }

        .tabs {
          display: flex;
          background: #fff;
          border-bottom: 2px solid #e0e0e0;
        }
        .tab-btn {
          padding: 12px 28px;
          border: none;
          background: none;
          cursor: pointer;
          font-size: 14px;
          font-weight: 600;
          color: #666;
          border-bottom: 3px solid transparent;
          margin-bottom: -2px;
          transition: all 0.2s;
        }
        .tab-btn.active { color: #1a1a2e; border-bottom-color: #f0c040; }
        .tab-btn:hover { background: #f8f8f8; }

        .main-content { background: #fff; padding: 28px; border-radius: 0 0 10px 10px; box-shadow: 0 4px 20px rgba(0,0,0,0.08); }

        /* Edit Form */
        .section-card { background: #f8f9fc; border: 1px solid #e8eaf0; border-radius: 8px; padding: 20px; margin-bottom: 20px; }
        .section-title { font-size: 13px; font-weight: 700; color: #1a1a2e; text-transform: uppercase; letter-spacing: 1px; margin: 0 0 16px; padding-bottom: 8px; border-bottom: 2px solid #f0c040; }
        .field-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
        .field-grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 14px; }
        .field-full { grid-column: 1 / -1; }
        .field-group { display: flex; flex-direction: column; gap: 4px; }
        .field-group label { font-size: 11px; font-weight: 600; color: #555; text-transform: uppercase; letter-spacing: 0.5px; }
        .field-group input, .field-group textarea {
          border: 1px solid #dde1ec;
          border-radius: 6px;
          padding: 8px 12px;
          font-size: 13px;
          outline: none;
          font-family: inherit;
          transition: border-color 0.2s;
          background: #fff;
        }
        .field-group input:focus, .field-group textarea:focus { border-color: #f0c040; box-shadow: 0 0 0 2px rgba(240,192,64,0.15); }
        .field-group textarea { resize: vertical; min-height: 90px; }

        .doc-type-btn {
          padding: 10px 22px;
          border-radius: 8px;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.2s;
        }
        .doc-type-btn:hover { opacity: 0.85; }

        .upload-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 8px 16px;
          background: #1a1a2e;
          color: #f0c040;
          border: none;
          border-radius: 6px;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          margin-top: 4px;
        }
        .upload-btn:hover { background: #2d2d50; }
        .logo-preview { max-height: 60px; margin-top: 8px; border-radius: 4px; }

        /* Items Table Edit */
        .items-table-wrap { overflow-x: auto; }
        .items-edit-table { width: 100%; border-collapse: collapse; }
        .items-edit-table th { background: #1a1a2e; color: #f0c040; font-size: 12px; text-transform: uppercase; padding: 10px 12px; text-align: left; }
        .items-edit-table td { padding: 8px; border-bottom: 1px solid #e8eaf0; vertical-align: top; }
        .items-edit-table input, .items-edit-table textarea {
          width: 100%;
          border: 1px solid #dde1ec;
          border-radius: 6px;
          padding: 6px 10px;
          font-size: 13px;
          font-family: inherit;
          outline: none;
          background: #fff;
        }
        .items-edit-table input:focus, .items-edit-table textarea:focus { border-color: #f0c040; }
        .items-edit-table textarea { min-height: 80px; resize: vertical; }

        .btn-add { background: #1a1a2e; color: #f0c040; border: none; border-radius: 6px; padding: 9px 18px; font-size: 13px; font-weight: 600; cursor: pointer; margin-top: 10px; }
        .btn-add:hover { background: #2d2d50; }
        .btn-remove { background: #ff4d4f; color: #fff; border: none; border-radius: 4px; padding: 5px 10px; font-size: 12px; cursor: pointer; white-space: nowrap; }
        .btn-remove:hover { background: #d9363e; }

        .btn-print {
          background: #1a1a2e;
          color: #f0c040;
          border: none;
          border-radius: 8px;
          padding: 12px 32px;
          font-size: 15px;
          font-weight: 700;
          cursor: pointer;
          letter-spacing: 1px;
          display: block;
          margin: 20px auto 0;
        }
        .btn-print:hover { background: #2d2d50; }

        /* Invoice Print Preview */
        .invoice-print {
          font-family: 'Georgia', serif;
          max-width: 800px;
          margin: 0 auto;
          padding: 40px;
          background: #fff;
          color: #111;
        }

        .inv-header { display: flex; align-items: flex-start; gap: 24px; margin-bottom: 12px; }
        .inv-logo-area { flex-shrink: 0; }
        .inv-logo-img { object-fit: contain; display: block; }
        .inv-logo-placeholder {
          width: 90px; height: 90px;
          background: #1a1a2e;
          border-radius: 8px;
          display: flex; align-items: center; justify-content: center;
          font-size: 28px; font-weight: 700; color: #f0c040;
        }
        .inv-company-info { flex: 1; text-align: right; }
        .inv-company-name { font-size: 22px; font-weight: 700; margin: 0 0 6px; color: #1a1a2e; }
        .inv-company-info p { margin: 2px 0; font-size: 13px; color: #444; }

        .inv-divider { height: 2px; background: #222; margin: 14px 0; }

        .inv-title { text-align: center; font-size: 26px; font-weight: 700; margin: 14px 0 20px; letter-spacing: 1px; }

        .inv-meta-row { display: flex; justify-content: space-between; margin-bottom: 24px; }
        .inv-customer { max-width: 55%; }
        .inv-label { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; margin: 0 0 4px; }
        .inv-dates { text-align: right; }
        .inv-dates p { margin: 2px 0; font-size: 13px; }
        .inv-dates span.num { font-family: 'Noto Serif', Georgia, serif; font-weight: 600; }
        .inv-num { font-family: 'Noto Serif', Georgia, serif; font-weight: 600; }

        .inv-table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
        .inv-table th {
          border: 1px solid #333;
          background: #fff;
          padding: 10px 14px;
          font-size: 12px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          text-align: left;
          font-weight: 700;
        }
        .inv-table td { border: 1px solid #333; padding: 14px; font-size: 13px; vertical-align: top; }
        .inv-amount { text-align: right; white-space: nowrap; font-family: 'Noto Serif', Georgia, serif; font-size: 15px; font-weight: 600; letter-spacing: 0.5px; }

        .inv-footer-row { display: flex; justify-content: space-between; align-items: flex-start; gap: 20px; margin-bottom: 24px; }
        .inv-bank { font-size: 13px; max-width: 50%; }
        .inv-bank p { margin: 3px 0; }
        .inv-totals { min-width: 220px; }
        .inv-total-row { display: flex; justify-content: space-between; gap: 20px; padding: 5px 0; font-size: 13px; }
        .inv-total-row span:last-child { font-weight: 600; text-align: right; font-family: 'Noto Serif', Georgia, serif; font-size: 15px; letter-spacing: 0.5px; }
        .inv-total-final { border-top: 2px solid #222; margin-top: 6px; padding-top: 8px; font-size: 16px; font-weight: 700; }
        .inv-total-final span:last-child { font-family: 'Noto Serif', Georgia, serif; font-size: 18px; font-weight: 700; letter-spacing: 1px; }

        .inv-thankyou { text-align: center; font-weight: 700; font-size: 14px; margin: 20px 0; text-transform: uppercase; letter-spacing: 1px; }

        .inv-sig-row { display: flex; justify-content: center; gap: 80px; margin: 24px 0 10px; align-items: flex-end; }
        .inv-sig-box { text-align: center; font-size: 12px; min-width: 160px; display: flex; flex-direction: column; justify-content: flex-end; }
        .inv-sig-img-wrap { height: 75px; display: flex; align-items: flex-end; justify-content: center; margin-bottom: 0; }
        .inv-sig-img { max-height: 65px; max-width: 140px; display: block; mix-blend-mode: multiply; object-fit: contain; }
        .inv-sig-line { border-top: 1px solid #333; margin-top: 6px; margin-bottom: 5px; }
        .inv-sig-label { font-size: 12px; color: #333; margin: 0; }
        .inv-date-signed-label { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.8px; color: #555; margin: 0; }
        .inv-date-value { font-family: 'Noto Serif', Georgia, serif; font-size: 15px; font-weight: 600; color: #111; margin: 0 0 0; letter-spacing: 0.5px; height: 75px; display: flex; align-items: flex-end; justify-content: center; }

        .inv-bottom-footer { text-align: center; padding-top: 14px; border-top: 3px solid #d6ac3e; margin-top: 10px; position: relative; }
        .inv-bottom-footer p { margin: 2px 0; }
        .inv-footer-name { font-size: 15px; font-weight: 700; color: #692e79; }
        .inv-footer-detail { font-size: 12px; font-weight: 600; color: #692e79; }

        /* Print styles */
        @media print {
          body { background: #fff; }
          .app-wrap { padding: 0; max-width: 100%; }
          .app-header, .tabs, .no-print { display: none !important; }
          .main-content { box-shadow: none; padding: 0; }
          .invoice-print { padding: 20px; max-width: 100%; }
          @page { margin: 15mm; }
        }

        @media (max-width: 600px) {
          .field-grid, .field-grid-3 { grid-template-columns: 1fr; }
          .inv-header { flex-direction: column; }
          .inv-company-info { text-align: left; }
          .inv-meta-row { flex-direction: column; }
          .inv-footer-row { flex-direction: column; }
          .inv-sig-row { flex-direction: column; }
        }
      `}</style>

      <div className="app-wrap">
        <div className="app-header">
          <div>
            <h1>📄 Invoice Generator</h1>
            <p>All Native Design.</p>
          </div>
          <button className="btn-print no-print" onClick={handlePrint}>🖨️ Print / Save PDF</button>
        </div>

        <div className="tabs no-print">
          <button className={`tab-btn ${activeTab === "edit" ? "active" : ""}`} onClick={() => setActiveTab("edit")}>✏️ Edit Details</button>
          <button className={`tab-btn ${activeTab === "preview" ? "active" : ""}`} onClick={() => setActiveTab("preview")}>👁️ Preview</button>
        </div>

        <div className="main-content">
          {activeTab === "edit" ? (
            <div>
              {/* Document Type */}
              <div className="section-card">
                <p className="section-title">📑 Document Type</p>
                <div style={{ display: "flex", gap: 10 }}>
                  <button
                    onClick={() => setDocType("invoice")}
                    className="doc-type-btn"
                    style={{
                      background: docType === "invoice" ? "#1a1a2e" : "#fff",
                      color: docType === "invoice" ? "#f0c040" : "#555",
                      border: docType === "invoice" ? "2px solid #1a1a2e" : "1px solid #dde1ec",
                    }}
                  >
                    🧾 Invoice
                  </button>
                  <button
                    onClick={() => setDocType("quotation")}
                    className="doc-type-btn"
                    style={{
                      background: docType === "quotation" ? "#1a1a2e" : "#fff",
                      color: docType === "quotation" ? "#f0c040" : "#555",
                      border: docType === "quotation" ? "2px solid #1a1a2e" : "1px solid #dde1ec",
                    }}
                  >
                    📋 Quotation
                  </button>
                </div>
              </div>

              {/* Company Details */}
              <div className="section-card">
                <p className="section-title">🏢 Company Details</p>
                <div className="field-grid">
                  <div className="field-group">
                    <label>Company Name</label>
                    <input value={company.name} onChange={e => setCompany(c => ({ ...c, name: e.target.value }))} />
                  </div>
                  <div className="field-group">
                    <label>Tagline</label>
                    <input value={company.tagline} onChange={e => setCompany(c => ({ ...c, tagline: e.target.value }))} />
                  </div>
                  <div className="field-group">
                    <label>Phone 1</label>
                    <input value={company.phone1} onChange={e => setCompany(c => ({ ...c, phone1: e.target.value }))} />
                  </div>
                  <div className="field-group">
                    <label>Phone 2</label>
                    <input value={company.phone2} onChange={e => setCompany(c => ({ ...c, phone2: e.target.value }))} />
                  </div>
                  <div className="field-group">
                    <label>Email</label>
                    <input value={company.email} onChange={e => setCompany(c => ({ ...c, email: e.target.value }))} />
                  </div>
                  <div className="field-group">
                    <label>Address</label>
                    <input value={company.address} onChange={e => setCompany(c => ({ ...c, address: e.target.value }))} />
                  </div>
                  <div className="field-group field-full">
                    <label>Logo</label>
                    <div>
                      <button className="upload-btn" onClick={() => logoInputRef.current.click()}>📁 Upload Logo</button>
                      <input ref={logoInputRef} type="file" accept="image/*" style={{ display: "none" }} onChange={handleLogoUpload} />
                      {company.logo && (
                        <div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
                          <img src={company.logo} alt="Logo preview" style={{ height: logoHeight, width: "auto", maxWidth: logoHeight * 1.6, objectFit: "contain", borderRadius: 6, border: "1px solid #dde1ec", padding: 4, background: "#fff" }} />
                          <div style={{ flex: 1, minWidth: 180 }}>
                            <label style={{ fontSize: 11, fontWeight: 600, color: "#555", textTransform: "uppercase", letterSpacing: "0.5px", display: "block", marginBottom: 6 }}>
                              Logo Height: <span style={{ color: "#1a1a2e", fontWeight: 700 }}>{logoHeight}px</span>
                            </label>
                            <input
                              type="range"
                              min="50" max="200" step="5"
                              value={logoHeight}
                              onChange={e => setLogoHeight(Number(e.target.value))}
                              style={{ width: "100%", accentColor: "#f0c040", cursor: "pointer" }}
                            />
                            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#888", marginTop: 2 }}>
                              <span>50px</span><span>Small</span><span>Medium</span><span>Large</span><span>200px</span>
                            </div>
                            <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                              {[70, 110, 150, 190].map(h => (
                                <button key={h} onClick={() => setLogoHeight(h)}
                                  style={{ padding: "4px 10px", fontSize: 11, border: logoHeight === h ? "2px solid #f0c040" : "1px solid #dde1ec", borderRadius: 6, background: logoHeight === h ? "#1a1a2e" : "#fff", color: logoHeight === h ? "#f0c040" : "#555", cursor: "pointer", fontWeight: 600 }}>
                                  {h === 70 ? "S" : h === 110 ? "M" : h === 150 ? "L" : "XL"}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Invoice Details */}
              <div className="section-card">
                <p className="section-title">🧾 Invoice Details</p>
                <div className="field-grid-3">
                  <div className="field-group">
                    <label>Invoice No</label>
                    <input value={invoice.number} onChange={e => setInvoice(inv => ({ ...inv, number: e.target.value }))} />
                  </div>
                  <div className="field-group">
                    <label>Date (DD/MM/YYYY)</label>
                    <input value={invoice.date} onChange={e => setInvoice(inv => ({ ...inv, date: e.target.value }))} />
                  </div>
                </div>
              </div>

              {/* Customer */}
              <div className="section-card">
                <p className="section-title">👤 Customer Details</p>
                <div className="field-grid">
                  <div className="field-group field-full">
                    <label>Customer / Organization Name</label>
                    <input value={invoice.customer.name} onChange={e => setInvoice(inv => ({ ...inv, customer: { ...inv.customer, name: e.target.value } }))} />
                  </div>
                  <div className="field-group">
                    <label>Address Line</label>
                    <input value={invoice.customer.address} onChange={e => setInvoice(inv => ({ ...inv, customer: { ...inv.customer, address: e.target.value } }))} />
                  </div>
                  <div className="field-group">
                    <label>City / Division</label>
                    <input value={invoice.customer.city} onChange={e => setInvoice(inv => ({ ...inv, customer: { ...inv.customer, city: e.target.value } }))} />
                  </div>
                </div>
              </div>

              {/* Items */}
              <div className="section-card">
                <p className="section-title">📋 Services / Items</p>
                <div className="items-table-wrap">
                  <table className="items-edit-table">
                    <thead>
                      <tr>
                        <th style={{ width: "65%" }}>Description</th>
                        <th style={{ width: "20%" }}>Charge (RS)</th>
                        <th style={{ width: "15%" }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {invoice.items.map((item) => (
                        <tr key={item.id}>
                          <td>
                            <textarea
                              value={item.description}
                              onChange={e => updateItem(item.id, "description", e.target.value)}
                              placeholder="Service description..."
                            />
                          </td>
                          <td>
                            <input
                              type="number"
                              value={item.charge}
                              onChange={e => updateItem(item.id, "charge", e.target.value)}
                              placeholder="0.00"
                            />
                          </td>
                          <td>
                            <button className="btn-remove" onClick={() => removeItem(item.id)}>✕ Remove</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <button className="btn-add" onClick={addItem}>+ Add Item</button>
              </div>

              {/* Discount */}
              <div className="section-card">
                <p className="section-title">💰 Totals</p>
                <div className="field-grid">
                  <div className="field-group">
                    <label>Discount (RS) — leave 0 for none</label>
                    <input type="number" value={invoice.discount} onChange={e => setInvoice(inv => ({ ...inv, discount: e.target.value }))} placeholder="0" />
                  </div>
                </div>
                <div style={{ marginTop: 12, fontSize: 14, color: "#333" }}>
                  <p style={{ margin: "4px 0" }}>Subtotal: <strong>RS. {fmt(subtotal)}</strong></p>
                  <p style={{ margin: "4px 0" }}>Discount: <strong>{discount > 0 ? `RS. ${fmt(discount)}` : "-"}</strong></p>
                  <p style={{ margin: "4px 0", fontSize: 16 }}>Total: <strong>RS. {fmt(total)}</strong></p>
                </div>
              </div>

              {/* Bank */}
              <div className="section-card">
                <p className="section-title">🏦 Payment / Bank Details</p>
                <div className="field-grid">
                  <div className="field-group">
                    <label>Account Holder Name</label>
                    <input value={billing.name} onChange={e => setBilling(b => ({ ...b, name: e.target.value }))} />
                  </div>
                  <div className="field-group">
                    <label>Bank Name</label>
                    <input value={billing.bank} onChange={e => setBilling(b => ({ ...b, bank: e.target.value }))} />
                  </div>
                  <div className="field-group">
                    <label>Account Number</label>
                    <input value={billing.account} onChange={e => setBilling(b => ({ ...b, account: e.target.value }))} />
                  </div>
                </div>
              </div>

              {/* Signature */}
              <div className="section-card">
                <p className="section-title">✍️ Signature</p>
                <div>
                  <button className="upload-btn" onClick={() => sigInputRef.current.click()}>📁 Upload Signature</button>
                  <input ref={sigInputRef} type="file" accept="image/*" style={{ display: "none" }} onChange={handleSigUpload} />
                  {invoice.signature && (
                    <div style={{ marginTop: 10, background: "#f0f0f0", padding: 10, borderRadius: 6, display: "inline-block" }}>
                      <img src={invoice.signature} alt="Signature" style={{ maxHeight: 60, display: "block", mixBlendMode: "multiply" }} />
                    </div>
                  )}
                  <p style={{ fontSize: 11, color: "#888", marginTop: 6 }}>Black bg image upload කළොත් mix-blend-mode automatically transparent කරනවා</p>
                </div>
              </div>

              <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
                <button className="btn-print" onClick={() => setActiveTab("preview")}>👁️ Preview Invoice</button>
                <button className="btn-print" onClick={handlePrint}>🖨️ Print / Save PDF</button>
              </div>
            </div>
          ) : (
            <div>
              <PrintPreview />
              <div className="no-print" style={{ display: "flex", gap: 12, justifyContent: "center", marginTop: 20 }}>
                <button className="btn-print" onClick={() => setActiveTab("edit")}>✏️ Back to Edit</button>
                <button className="btn-print" onClick={handlePrint}>🖨️ Print / Save PDF</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
