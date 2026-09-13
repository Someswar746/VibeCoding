import { useState, useRef } from "react";
import {
  IndianRupee,
  Smartphone,
  Wallet,
  Download,
  Trash2,
  Plus,
  Users,
  Receipt,
  ArrowUpCircle,
  ArrowDownCircle,
  PiggyBank,
} from "lucide-react";

// ---------- Small decorative Ganesh + mouse-vahana motif (stylised, non-photographic) ----------
function GaneshMotif({ className = "" }) {
  return (
    <svg viewBox="0 0 260 220" className={className} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="skin" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F2A65A" />
          <stop offset="100%" stopColor="#D9822B" />
        </linearGradient>
        <linearGradient id="crown" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFD873" />
          <stop offset="100%" stopColor="#E8A93B" />
        </linearGradient>
      </defs>

      {/* halo */}
      <circle cx="130" cy="88" r="72" fill="#FFF3D6" opacity="0.55" />

      {/* ears */}
      <path d="M58 78 C30 70 24 118 56 132 C74 138 82 118 78 100 Z" fill="#8B1E3F" opacity="0.9" />
      <path d="M202 78 C230 70 236 118 204 132 C186 138 178 118 182 100 Z" fill="#8B1E3F" opacity="0.9" />

      {/* head */}
      <ellipse cx="130" cy="96" rx="58" ry="54" fill="url(#skin)" />

      {/* crown */}
      <path d="M92 56 C100 24 160 24 168 56 C150 44 110 44 92 56Z" fill="url(#crown)" stroke="#B4771E" strokeWidth="2" />
      <circle cx="130" cy="30" r="8" fill="#8B1E3F" />

      {/* eyes */}
      <ellipse cx="112" cy="92" rx="6" ry="7" fill="#3B2412" />
      <ellipse cx="148" cy="92" rx="6" ry="7" fill="#3B2412" />

      {/* trunk */}
      <path
        d="M130 108 C122 118 118 132 132 142 C144 150 138 164 122 166"
        fill="none"
        stroke="#D9822B"
        strokeWidth="14"
        strokeLinecap="round"
      />
      <path
        d="M130 108 C122 118 118 132 132 142 C144 150 138 164 122 166"
        fill="none"
        stroke="#B4661C"
        strokeWidth="14"
        strokeLinecap="round"
        opacity="0.15"
      />

      {/* tusk */}
      <path d="M148 116 L160 124" stroke="#FFF8ED" strokeWidth="5" strokeLinecap="round" />

      {/* modak (sweet) held below */}
      <path d="M164 128 q10 -14 22 -2 q6 10 -6 16 q-16 6 -16 -14Z" fill="#F4B942" stroke="#B4771E" strokeWidth="1.5" />

      {/* mouse vahana */}
      <g transform="translate(60 168)">
        <ellipse cx="60" cy="26" rx="46" ry="20" fill="#7A6A57" />
        <circle cx="14" cy="14" r="14" fill="#7A6A57" />
        <circle cx="9" cy="9" r="4" fill="#C9BBA6" />
        <circle cx="19" cy="9" r="4" fill="#C9BBA6" />
        <circle cx="9" cy="10" r="1.6" fill="#2A2117" />
        <circle cx="19" cy="10" r="1.6" fill="#2A2117" />
        <path d="M100 26 C118 18 128 28 122 36" stroke="#7A6A57" strokeWidth="5" fill="none" strokeLinecap="round" />
      </g>
    </svg>
  );
}

function ModakDivider() {
  return (
    <div className="flex items-center justify-center gap-3 py-1 select-none" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} width="14" height="14" viewBox="0 0 24 24">
          <path
            d="M12 3c5 0 9 3 9 8 0 6-4 10-9 10S3 17 3 11c0-5 4-8 9-8Z"
            fill={i % 2 === 0 ? "#E8720C" : "#3D7A4D"}
            opacity="0.55"
          />
        </svg>
      ))}
    </div>
  );
}

// ---------- helpers ----------
const inr = (n) =>
  "₹" + Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 });

const uid = () => Math.random().toString(36).slice(2, 10);

const todayStr = () =>
  new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

export default function ChandaTracker() {
  const [committeeName, setCommitteeName] = useState("Sri Ganesh Utsav Mandali");
  const [editingCommittee, setEditingCommittee] = useState(false);

  const [donations, setDonations] = useState([]);
  const [expenses, setExpenses] = useState([]);

  const [form, setForm] = useState({ name: "", fatherName: "", amount: "", mode: "Cash" });
  const [formErrors, setFormErrors] = useState({});

  const [expForm, setExpForm] = useState({ item: "", amount: "" });
  const [expErrors, setExpErrors] = useState({});

  const [activeTab, setActiveTab] = useState("donations");

  const canvasRef = useRef(null);

  // ---- totals ----
  const totalCash = donations.filter((d) => d.mode === "Cash").reduce((s, d) => s + d.amount, 0);
  const totalUPI = donations.filter((d) => d.mode === "UPI").reduce((s, d) => s + d.amount, 0);
  const totalCollection = totalCash + totalUPI;
  const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
  const remaining = totalCollection - totalExpenses;

  // ---- form handlers ----
  function validateDonation() {
    const err = {};
    if (!form.name.trim()) err.name = "Name is required";
    if (!form.fatherName.trim()) err.fatherName = "Father's name is required";
    const amt = Number(form.amount);
    if (!form.amount || isNaN(amt) || amt <= 0) err.amount = "Enter a valid amount";
    setFormErrors(err);
    return Object.keys(err).length === 0;
  }

  function addDonation(e) {
    e.preventDefault();
    if (!validateDonation()) return;
    const entry = {
      id: uid(),
      name: form.name.trim(),
      fatherName: form.fatherName.trim(),
      amount: Number(form.amount),
      mode: form.mode,
      date: todayStr(),
      receiptNo: donations.length + 1,
    };
    setDonations((prev) => [entry, ...prev]);
    setForm({ name: "", fatherName: "", amount: "", mode: form.mode });
    setFormErrors({});
  }

  function removeDonation(id) {
    setDonations((prev) => prev.filter((d) => d.id !== id));
  }

  function validateExpense() {
    const err = {};
    if (!expForm.item.trim()) err.item = "Expense name is required";
    const amt = Number(expForm.amount);
    if (!expForm.amount || isNaN(amt) || amt <= 0) err.amount = "Enter a valid amount";
    setExpErrors(err);
    return Object.keys(err).length === 0;
  }

  function addExpense(e) {
    e.preventDefault();
    if (!validateExpense()) return;
    const entry = {
      id: uid(),
      item: expForm.item.trim(),
      amount: Number(expForm.amount),
      date: todayStr(),
    };
    setExpenses((prev) => [entry, ...prev]);
    setExpForm({ item: "", amount: "" });
    setExpErrors({});
  }

  function removeExpense(id) {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  }

  // ---- receipt image download (HTML5 canvas) ----
  function downloadReceipt(donation) {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const W = 640;
    const H = 760;
    canvas.width = W;
    canvas.height = H;

    // background
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#FFF8ED");
    bg.addColorStop(1, "#FFEFD6");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // outer border
    ctx.strokeStyle = "#B4771E";
    ctx.lineWidth = 6;
    ctx.strokeRect(18, 18, W - 36, H - 36);
    ctx.strokeStyle = "#E8720C";
    ctx.lineWidth = 2;
    ctx.strokeRect(30, 30, W - 60, H - 60);

    // header band
    ctx.fillStyle = "#8B1E3F";
    ctx.fillRect(30, 30, W - 60, 96);

    ctx.fillStyle = "#FFD873";
    ctx.font = "bold 22px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("|| Shree Ganeshay Namah ||", W / 2, 66);

    ctx.fillStyle = "#FFF8ED";
    ctx.font = "bold 26px Georgia, serif";
    ctx.fillText(committeeName || "Ganesh Utsav Committee", W / 2, 102);

    // sub title
    ctx.fillStyle = "#8B1E3F";
    ctx.font = "italic 18px Georgia, serif";
    ctx.fillText("Vinayaka Chaviti Chanda Receipt", W / 2, 158);

    ctx.strokeStyle = "#E8720C";
    ctx.beginPath();
    ctx.moveTo(70, 176);
    ctx.lineTo(W - 70, 176);
    ctx.stroke();

    // receipt no + date
    ctx.textAlign = "left";
    ctx.fillStyle = "#3B2412";
    ctx.font = "16px Georgia, serif";
    ctx.fillText(`Receipt No: ${String(donation.receiptNo).padStart(3, "0")}`, 60, 208);
    ctx.textAlign = "right";
    ctx.fillText(`Date: ${donation.date}`, W - 60, 208);
    ctx.textAlign = "left";

    // details block
    const rows = [
      ["Donor Name", donation.name],
      ["Father's Name", donation.fatherName],
      ["Payment Mode", donation.mode],
      ["Amount", inr(donation.amount)],
    ];

    let y = 270;
    rows.forEach(([label, val]) => {
      ctx.fillStyle = "#8B1E3F";
      ctx.font = "bold 17px Georgia, serif";
      ctx.fillText(label, 60, y);
      ctx.fillStyle = "#3B2412";
      ctx.font = "17px Georgia, serif";
      ctx.textAlign = "right";
      ctx.fillText(String(val), W - 60, y);
      ctx.textAlign = "left";
      ctx.strokeStyle = "#E8C99A";
      ctx.beginPath();
      ctx.moveTo(60, y + 14);
      ctx.lineTo(W - 60, y + 14);
      ctx.stroke();
      y += 58;
    });

    // big amount box
    ctx.fillStyle = "#3D7A4D";
    ctx.fillRect(60, y + 10, W - 120, 74);
    ctx.fillStyle = "#FFF8ED";
    ctx.font = "bold 30px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(inr(donation.amount), W / 2, y + 58);

    // footer
    ctx.fillStyle = "#8B1E3F";
    ctx.font = "italic 15px Georgia, serif";
    ctx.fillText("Ganapati Bappa Morya!", W / 2, H - 60);
    ctx.font = "13px Georgia, serif";
    ctx.fillStyle = "#B4771E";
    ctx.fillText("Thank you for your generous contribution", W / 2, H - 38);

    const link = document.createElement("a");
    link.download = `chanda-receipt-${donation.name.replace(/\s+/g, "_")}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  return (
    <div className="min-h-screen bg-[#FFF8ED] text-[#3B2412]">
      <canvas ref={canvasRef} className="hidden" />

      {/* ---- Hero header ---- */}
      <header className="relative overflow-hidden bg-gradient-to-b from-[#8B1E3F] to-[#6E1732] text-[#FFF8ED]">
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="absolute -top-8 -left-8 w-40 h-40 rounded-full bg-[#F4B942]" />
          <div className="absolute top-10 right-10 w-24 h-24 rounded-full bg-[#3D7A4D]" />
          <div className="absolute bottom-0 left-1/3 w-52 h-52 rounded-full bg-[#E8720C]" />
        </div>
        <div className="relative max-w-5xl mx-auto px-5 py-8 flex flex-col sm:flex-row items-center gap-5">
          <GaneshMotif className="w-28 h-28 sm:w-36 sm:h-36 shrink-0 drop-shadow-lg" />
          <div className="text-center sm:text-left flex-1">
            <p className="uppercase-none text-[#F4B942] text-sm tracking-wide mb-1">
              || Shree Ganeshay Namah ||
            </p>
            {editingCommittee ? (
              <input
                autoFocus
                value={committeeName}
                onChange={(e) => setCommitteeName(e.target.value)}
                onBlur={() => setEditingCommittee(false)}
                onKeyDown={(e) => e.key === "Enter" && setEditingCommittee(false)}
                className="text-2xl sm:text-3xl font-bold bg-transparent border-b-2 border-[#F4B942] outline-none text-[#FFF8ED] w-full sm:w-auto"
              />
            ) : (
              <h1
                onClick={() => setEditingCommittee(true)}
                className="text-2xl sm:text-3xl font-bold cursor-pointer inline-flex items-center gap-2 hover:opacity-90"
                title="Click to edit committee name"
              >
                {committeeName}
                <span className="text-xs font-normal text-[#F4B942] opacity-80">(edit)</span>
              </h1>
            )}
            <p className="text-[#EBC9CE] mt-1">Vinayaka Chaviti Chanda Collection Book</p>
          </div>
        </div>
      </header>

      <ModakDivider />

      {/* ---- Summary cards ---- */}
      <section className="max-w-5xl mx-auto px-5 mt-4 grid grid-cols-2 md:grid-cols-4 gap-3">
        <SummaryCard
          icon={<Wallet className="w-5 h-5" />}
          label="Cash Collected"
          value={inr(totalCash)}
          color="text-[#8B1E3F]"
          bg="bg-[#FBE7EC]"
        />
        <SummaryCard
          icon={<Smartphone className="w-5 h-5" />}
          label="UPI Collected"
          value={inr(totalUPI)}
          color="text-[#1E5F8B]"
          bg="bg-[#E4F0FA]"
        />
        <SummaryCard
          icon={<ArrowDownCircle className="w-5 h-5" />}
          label="Total Expenses"
          value={inr(totalExpenses)}
          color="text-[#B4531E]"
          bg="bg-[#FCEAD9]"
        />
        <SummaryCard
          icon={<PiggyBank className="w-5 h-5" />}
          label="Balance Remaining"
          value={inr(remaining)}
          color={remaining >= 0 ? "text-[#2E6B3E]" : "text-[#B4271E]"}
          bg={remaining >= 0 ? "bg-[#E6F2E6]" : "bg-[#FBE3E1]"}
          highlight
        />
      </section>

      <div className="max-w-5xl mx-auto px-5 mt-3">
        <div className="flex items-center justify-between text-sm text-[#8B1E3F] bg-[#FDEFDB] border border-[#F0D6A6] rounded-lg px-4 py-2">
          <span className="flex items-center gap-1.5">
            <ArrowUpCircle className="w-4 h-4" /> Total Collection: <b>{inr(totalCollection)}</b>
          </span>
          <span className="flex items-center gap-1.5">
            <Users className="w-4 h-4" /> {donations.length} contributor{donations.length !== 1 ? "s" : ""}
          </span>
        </div>
      </div>

      {/* ---- Tabs ---- */}
      <main className="max-w-5xl mx-auto px-5 mt-6 pb-16">
        <div className="flex gap-2 mb-5 border-b border-[#EAD8B8]">
          {[
            { id: "donations", label: "Chanda Collection", icon: <IndianRupee className="w-4 h-4" /> },
            { id: "expenses", label: "Expenses", icon: <ArrowDownCircle className="w-4 h-4" /> },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold rounded-t-lg transition-colors ${
                activeTab === t.id
                  ? "bg-[#8B1E3F] text-[#FFF8ED]"
                  : "text-[#8B1E3F] hover:bg-[#FBE7EC]"
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>

        {activeTab === "donations" ? (
          <div className="grid md:grid-cols-5 gap-6">
            {/* form */}
            <form
              onSubmit={addDonation}
              className="md:col-span-2 bg-white/70 border border-[#F0D6A6] rounded-xl p-5 h-fit"
            >
              <h2 className="font-bold text-lg mb-4 text-[#8B1E3F]">Add Chanda</h2>

              <Field label="Name" required error={formErrors.name}>
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Donor's name"
                  className={inputCls(formErrors.name)}
                />
              </Field>

              <Field label="Father's Name" required error={formErrors.fatherName}>
                <input
                  value={form.fatherName}
                  onChange={(e) => setForm({ ...form, fatherName: e.target.value })}
                  placeholder="Father's name"
                  className={inputCls(formErrors.fatherName)}
                />
              </Field>

              <Field label="Chanda Amount" required error={formErrors.amount}>
                <div className="relative">
                  <IndianRupee className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#B4771E]" />
                  <input
                    value={form.amount}
                    onChange={(e) => setForm({ ...form, amount: e.target.value })}
                    placeholder="0"
                    inputMode="numeric"
                    className={inputCls(formErrors.amount) + " pl-9"}
                  />
                </div>
              </Field>

              <Field label="Payment Mode" required>
                <div className="flex gap-2">
                  {["Cash", "UPI"].map((m) => (
                    <button
                      type="button"
                      key={m}
                      onClick={() => setForm({ ...form, mode: m })}
                      className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg border text-sm font-medium transition-colors ${
                        form.mode === m
                          ? "bg-[#8B1E3F] text-[#FFF8ED] border-[#8B1E3F]"
                          : "border-[#E0C89A] text-[#8B1E3F] hover:bg-[#FBE7EC]"
                      }`}
                    >
                      {m === "Cash" ? <Wallet className="w-4 h-4" /> : <Smartphone className="w-4 h-4" />}
                      {m}
                    </button>
                  ))}
                </div>
              </Field>

              <button
                type="submit"
                className="mt-2 w-full flex items-center justify-center gap-1.5 bg-[#3D7A4D] hover:bg-[#336740] text-white font-semibold py-2.5 rounded-lg transition-colors"
              >
                <Plus className="w-4 h-4" /> Add Chanda
              </button>
            </form>

            {/* list */}
            <div className="md:col-span-3 space-y-3">
              {donations.length === 0 ? (
                <EmptyState text="No chanda recorded yet. Add the first contribution using the form." />
              ) : (
                donations.map((d) => (
                  <div
                    key={d.id}
                    className="bg-white border border-[#F0D6A6] rounded-xl p-4 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-[#3B2412] truncate">{d.name}</p>
                      <p className="text-xs text-[#8A7860]">S/o {d.fatherName}</p>
                      <p className="text-xs text-[#B4771E] mt-0.5">{d.date}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span
                        className={`text-xs px-2 py-1 rounded-full font-medium flex items-center gap-1 ${
                          d.mode === "Cash" ? "bg-[#FBE7EC] text-[#8B1E3F]" : "bg-[#E4F0FA] text-[#1E5F8B]"
                        }`}
                      >
                        {d.mode === "Cash" ? <Wallet className="w-3 h-3" /> : <Smartphone className="w-3 h-3" />}
                        {d.mode}
                      </span>
                      <span className="font-bold text-[#3D7A4D]">{inr(d.amount)}</span>
                      <button
                        onClick={() => downloadReceipt(d)}
                        title="Download receipt image"
                        className="p-2 rounded-lg bg-[#FDEFDB] hover:bg-[#F0D6A6] text-[#8B1E3F]"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => removeDonation(d.id)}
                        title="Remove"
                        className="p-2 rounded-lg hover:bg-[#FBE3E1] text-[#B4271E]"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : (
          <div className="grid md:grid-cols-5 gap-6">
            {/* expense form */}
            <form
              onSubmit={addExpense}
              className="md:col-span-2 bg-white/70 border border-[#F0D6A6] rounded-xl p-5 h-fit"
            >
              <h2 className="font-bold text-lg mb-4 text-[#8B1E3F]">Add Expense</h2>

              <Field label="Expense Item" required error={expErrors.item}>
                <input
                  value={expForm.item}
                  onChange={(e) => setExpForm({ ...expForm, item: e.target.value })}
                  placeholder="e.g. Decoration, Pandal, Prasadam"
                  className={inputCls(expErrors.item)}
                />
              </Field>

              <Field label="Amount" required error={expErrors.amount}>
                <div className="relative">
                  <IndianRupee className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#B4771E]" />
                  <input
                    value={expForm.amount}
                    onChange={(e) => setExpForm({ ...expForm, amount: e.target.value })}
                    placeholder="0"
                    inputMode="numeric"
                    className={inputCls(expErrors.amount) + " pl-9"}
                  />
                </div>
              </Field>

              <button
                type="submit"
                className="mt-2 w-full flex items-center justify-center gap-1.5 bg-[#B4531E] hover:bg-[#994318] text-white font-semibold py-2.5 rounded-lg transition-colors"
              >
                <Plus className="w-4 h-4" /> Add Expense
              </button>
            </form>

            <div className="md:col-span-3 space-y-3">
              {expenses.length === 0 ? (
                <EmptyState text="No expenses recorded yet. Log pandal, decoration or prasadam costs here." />
              ) : (
                expenses.map((ex) => (
                  <div
                    key={ex.id}
                    className="bg-white border border-[#F0D6A6] rounded-xl p-4 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-[#3B2412] truncate">{ex.item}</p>
                      <p className="text-xs text-[#B4771E] mt-0.5">{ex.date}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-bold text-[#B4531E]">{inr(ex.amount)}</span>
                      <button
                        onClick={() => removeExpense(ex.id)}
                        title="Remove"
                        className="p-2 rounded-lg hover:bg-[#FBE3E1] text-[#B4271E]"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </main>

      <footer className="text-center text-sm text-[#B4771E] pb-8 flex items-center justify-center gap-2">
        <Receipt className="w-4 h-4" /> Ganapati Bappa Morya — Mangal Murti Morya
      </footer>
    </div>
  );
}

function SummaryCard({ icon, label, value, color, bg, highlight }) {
  return (
    <div className={`rounded-xl p-3.5 ${bg} ${highlight ? "ring-2 ring-[#3D7A4D]/30" : ""}`}>
      <div className={`flex items-center gap-1.5 text-xs font-medium ${color} opacity-90`}>
        {icon}
        {label}
      </div>
      <p className={`text-xl font-bold mt-1 ${color}`}>{value}</p>
    </div>
  );
}

function Field({ label, required, error, children }) {
  return (
    <div className="mb-4">
      <label className="block text-sm font-medium text-[#3B2412] mb-1.5">
        {label} {required && <span className="text-[#B4271E]">*</span>}
      </label>
      {children}
      {error && <p className="text-xs text-[#B4271E] mt-1">{error}</p>}
    </div>
  );
}

function EmptyState({ text }) {
  return (
    <div className="border-2 border-dashed border-[#EAD8B8] rounded-xl p-10 text-center text-[#B4A180]">
      {text}
    </div>
  );
}

function inputCls(error) {
  return `w-full px-3 py-2 rounded-lg border outline-none text-sm transition-colors ${
    error
      ? "border-[#E08A85] focus:border-[#B4271E]"
      : "border-[#E0C89A] focus:border-[#8B1E3F]"
  }`;
}
