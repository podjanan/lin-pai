"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { toPng } from "html-to-image";

type Department = {
  id: number;
  name: string;
  english: string;
  icon: string;
  plan: number;
  actual: number;
  budget: number;
  spent: number;
  start: string;
  finish: string;
};

const seed: Department[] = [
  { id: 1, name: "แผนกผลิต", english: "Production", icon: "🏭", plan: 48, actual: 38, budget: 29, spent: 6, start: "2026-04-10", finish: "2026-10-20" },
  { id: 2, name: "แผนกสาธารณูปโภค", english: "Utility", icon: "🏗️", plan: 40, actual: 30, budget: 20, spent: 4, start: "2026-05-05", finish: "2026-10-15" },
  { id: 3, name: "แผนกซ่อมบำรุง", english: "Maintenance", icon: "⚙️", plan: 52, actual: 45, budget: 15, spent: 3.5, start: "2026-05-10", finish: "2026-10-28" },
  { id: 4, name: "แผนก QA/QC", english: "QA/QC", icon: "⚗️", plan: 45, actual: 35, budget: 10, spent: 2, start: "2026-05-10", finish: "2026-10-05" },
  { id: 5, name: "แผนกคลังสินค้า", english: "Warehouse", icon: "📦", plan: 30, actual: 20, budget: 8, spent: 1.3, start: "2026-06-15", finish: "2026-11-10" },
  { id: 6, name: "แผนกไฟฟ้า", english: "Electrical", icon: "⚡", plan: 35, actual: 25, budget: 6, spent: 0.8, start: "2026-05-20", finish: "2026-09-25" },
];

const departmentIcons = ["🏭", "🏗️", "⚙️", "⚗️", "📦", "⚡", "🔧", "🛠️", "🚰", "🔥", "🧪", "🧯", "🚚", "🏢", "🔩", "🪛"];
const reportMonths = [
  { label: "เม.ย. 69", date: "2026-04-01" },
  { label: "พ.ค. 69", date: "2026-05-01" },
  { label: "มิ.ย. 69", date: "2026-06-01" },
  { label: "ก.ค. 69", date: "2026-07-01" },
  { label: "ส.ค. 69", date: "2026-08-01" },
  { label: "ก.ย. 69", date: "2026-09-01" },
  { label: "ต.ค. 69", date: "2026-10-01" },
  { label: "พ.ย. 69", date: "2026-11-01" },
  { label: "ธ.ค. 69", date: "2026-12-01" },
];
const reportStart = Date.UTC(2026, 3, 1);
const reportEnd = Date.UTC(2026, 11, 31);

const clamp = (n: number) => Math.max(0, Math.min(100, Number.isFinite(n) ? n : 0));
const isIsoDate = (value?: string) => Boolean(value && /^\d{4}-\d{2}-\d{2}$/.test(value));
const isoDateTimestamp = (value: string) => {
  if (!isIsoDate(value)) return Number.NaN;
  const [year, month, day] = value.split("-").map(Number);
  return Date.UTC(year, month - 1, day);
};
const datePosition = (value: string) => {
  const timestamp = isoDateTimestamp(value);
  if (!Number.isFinite(timestamp)) return 0;
  return clamp(((timestamp - reportStart) / (reportEnd - reportStart)) * 100);
};
const schedulePosition = (department: Department) => {
  const left = datePosition(department.start);
  const end = Math.max(left, datePosition(department.finish));
  return { left, width: Math.max(0.8, end - left) };
};
const formatThaiDate = (value: string) => {
  if (!isIsoDate(value)) return "-";
  return new Intl.DateTimeFormat("th-TH", { day: "numeric", month: "short", year: "2-digit" }).format(new Date(`${value}T00:00:00`));
};
const dateAtProgress = (progress: number) => {
  const timestamp = reportStart + (reportEnd - reportStart) * (clamp(progress) / 100);
  return new Date(timestamp).toISOString().slice(0, 10);
};
const workDurationDays = (start: string, finish: string) => {
  if (!isIsoDate(start) || !isIsoDate(finish)) return 0;
  const startTime = new Date(`${start}T00:00:00Z`).getTime();
  const finishTime = new Date(`${finish}T00:00:00Z`).getTime();
  if (!Number.isFinite(startTime) || !Number.isFinite(finishTime) || finishTime < startTime) return 0;
  return Math.floor((finishTime - startTime) / 86_400_000) + 1;
};

function Field({ label, value, onChange, suffix, type = "number" }: {
  label: string; value: string | number; onChange: (value: string) => void; suffix?: string; type?: string;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <div className="input-wrap">
        <input type={type} value={value} min={type === "number" ? 0 : undefined} step="0.1" onChange={(e) => onChange(e.target.value)} />
        {suffix && <b>{suffix}</b>}
      </div>
    </label>
  );
}

export default function Home() {
  const [departments, setDepartments] = useState(seed);
  const [title, setTitle] = useState("สรุปข้อมูลงบประมาณที่ตั้ง และเกิดจริง เปรียบเทียบกับ %งานซ่อม");
  const [date, setDate] = useState("1 พ.ค. 69");
  const [activeId, setActiveId] = useState(1);
  const [editing, setEditing] = useState(true);
  const [exporting, setExporting] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem("repair-report-data");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setDepartments((parsed.departments ?? seed).map((department: Department) => {
          const fallback = seed.find((item) => item.id === department.id);
          return {
            ...department,
            start: isIsoDate(department.start) ? department.start : (fallback?.start ?? "2026-04-01"),
            finish: isIsoDate(department.finish) ? department.finish : (fallback?.finish ?? "2026-12-31"),
          };
        }));
        setTitle(parsed.title ?? title);
        setDate(parsed.date ?? date);
      } catch {}
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    localStorage.setItem("repair-report-data", JSON.stringify({ departments, title, date }));
  }, [departments, title, date]);

  const active = departments.find((d) => d.id === activeId) ?? departments[0];
  const totals = useMemo(() => {
    const budget = departments.reduce((sum, d) => sum + Number(d.budget || 0), 0);
    const totalWorkDays = departments.reduce(
      (sum, d) => sum + workDurationDays(d.start, d.finish),
      0,
    );
    const totalActualDays = departments.reduce((sum, d) => {
      const departmentDays = workDurationDays(d.start, d.finish);
      return sum + departmentDays * (clamp(d.actual) / 100);
    }, 0);

    return {
      budget,
      spent: departments.reduce((sum, d) => sum + Number(d.spent || 0), 0),
      progress: totalWorkDays > 0
        ? Math.round((totalActualDays / totalWorkDays) * 100)
        : 0,
    };
  }, [departments]);
  const maxBudget = useMemo(
    () => Math.max(0, ...departments.map((department) => Number(department.budget) || 0)),
    [departments],
  );

  const updateActive = (key: keyof Department, value: string) => {
    setDepartments((list) => list.map((d) => d.id === active.id
      ? { ...d, [key]: ["plan", "actual", "budget", "spent"].includes(key) ? Number(value) : value }
      : d));
  };

  const addDepartment = () => {
    const next = Math.max(0, ...departments.map((d) => d.id)) + 1;
    setDepartments((list) => [...list, { id: next, name: "แผนกใหม่", english: "Department", icon: "🔧", plan: 0, actual: 0, budget: 0, spent: 0, start: "2026-04-01", finish: "2026-12-31" }]);
    setActiveId(next);
  };

  const exportPng = async () => {
    if (!reportRef.current) return;
    setExporting(true);
    try {
      const dataUrl = await toPng(reportRef.current, { pixelRatio: 2, backgroundColor: "#ffffff", cacheBust: true });
      const link = document.createElement("a");
      link.download = `repair-report-${date.replace(/\s/g, "-")}.png`;
      link.href = dataUrl;
      link.click();
    } finally {
      setExporting(false);
    }
  };

  const resetData = () => {
    const confirmed = window.confirm(
      "ต้องการรีเซ็ตข้อมูลทั้งหมดกลับเป็นค่าเริ่มต้นใช่ไหม? การดำเนินการนี้ย้อนกลับไม่ได้",
    );
    if (!confirmed) return;

    setDepartments(seed.map((department) => ({ ...department })));
    setTitle("สรุปข้อมูลงบประมาณที่ตั้ง และเกิดจริง เปรียบเทียบกับ %งานซ่อม");
    setDate("1 พ.ค. 69");
    setActiveId(1);
    localStorage.removeItem("repair-report-data");
  };

  return (
    <main className={editing ? "app editing" : "app"}>
      <header className="topbar">
        <div className="brand"><span>R</span><div><strong>Repair Report</strong><small>สร้างรายงานจากข้อมูลของคุณ</small></div></div>
        <div className="top-actions">
          <span className="saved">● บันทึกอัตโนมัติแล้ว</span>
          <button className="reset" onClick={resetData}>รีเซ็ตข้อมูล</button>
          <button className="ghost" onClick={() => setEditing((v) => !v)}>{editing ? "ซ่อนแผงข้อมูล" : "แก้ไขข้อมูล"}</button>
          <button className="primary" onClick={exportPng} disabled={exporting}>{exporting ? "กำลังสร้างรูป..." : "ดาวน์โหลด PNG"}</button>
        </div>
      </header>

      <section className="workspace">
        {editing && (
          <aside className="editor">
            <div className="editor-heading">
              <div><p className="eyebrow">ข้อมูลรายงาน</p><h2>กรอกครั้งเดียว ได้รูปพร้อมใช้</h2></div>
              <span className="step">1 / 2</span>
            </div>
            <div className="meta-grid">
              <Field label="หัวข้อรายงาน" value={title} type="text" onChange={setTitle} />
              <Field label="ข้อมูล ณ วันที่" value={date} type="text" onChange={setDate} />
            </div>
            <div className="section-title"><span>รายชื่อแผนก</span><button onClick={addDepartment}>＋ เพิ่มแผนก</button></div>
            <div className="department-tabs">
              {departments.map((d) => (
                <button className={d.id === active.id ? "active" : ""} key={d.id} onClick={() => setActiveId(d.id)}>
                  <span>{d.icon}</span><div><strong>{d.name}</strong><small>จริง {d.actual}% · {d.spent.toFixed(2)} ลบ.</small></div>
                </button>
              ))}
            </div>
            <div className="form-card">
              <div className="form-title"><span className="big-icon">{active.icon}</span><div><h3>{active.name}</h3><p>แก้ไขข้อมูลแล้วดูผลทางขวามือได้ทันที</p></div></div>
              <div className="meta-grid">
                <Field label="ชื่อแผนก" value={active.name} type="text" onChange={(v) => updateActive("name", v)} />
                <Field label="ชื่อภาษาอังกฤษ" value={active.english} type="text" onChange={(v) => updateActive("english", v)} />
              </div>
              <div className="icon-field">
                <span>ไอคอนแผนก</span>
                <div className="icon-editor">
                  <div className="icon-options" role="group" aria-label="เลือกไอคอนแผนก">
                    {departmentIcons.map((icon) => (
                      <button
                        className={active.icon === icon ? "selected" : ""}
                        key={icon}
                        onClick={() => updateActive("icon", icon)}
                        aria-label={`ใช้ไอคอน ${icon}`}
                        aria-pressed={active.icon === icon}
                      >
                        {icon}
                      </button>
                    ))}
                  </div>
                  <label className="custom-icon">
                    <span>หรือพิมพ์อีโมจิเอง</span>
                    <input
                      value={active.icon}
                      onChange={(event) => updateActive("icon", event.target.value)}
                      aria-label="อีโมจิไอคอนแผนก"
                    />
                  </label>
                </div>
              </div>
              <div className="number-grid">
                <Field label="% งานตามแผน" value={active.plan} suffix="%" onChange={(v) => updateActive("plan", v)} />
                <Field label="% งานที่เกิดจริง" value={active.actual} suffix="%" onChange={(v) => updateActive("actual", v)} />
                <Field label="งบประมาณที่ตั้ง" value={active.budget} suffix="ลบ." onChange={(v) => updateActive("budget", v)} />
                <Field label="งบที่ใช้จริง" value={active.spent} suffix="ลบ." onChange={(v) => updateActive("spent", v)} />
              </div>
              <div className="meta-grid">
                <Field label="วันที่เริ่มต้น" value={active.start} type="date" onChange={(v) => updateActive("start", v)} />
                <Field label="คาดว่าเสร็จ" value={active.finish} type="date" onChange={(v) => updateActive("finish", v)} />
              </div>
              {departments.length > 1 && <button className="delete" onClick={() => {
                setDepartments((list) => list.filter((d) => d.id !== active.id));
                setActiveId(departments.find((d) => d.id !== active.id)?.id ?? 1);
              }}>ลบแผนกนี้</button>}
            </div>
          </aside>
        )}

        <section className="preview-pane">
          <div className="preview-label"><span>ตัวอย่างรายงาน</span><small>อัปเดตแบบเรียลไทม์</small></div>
          <div className="report-shell">
            <div className="report" ref={reportRef}>
              <div className="report-head">
                <div><h1>{title}</h1><p>ข้อมูล ณ วันที่ {date}</p></div>
                <div className="summary">
                  <div><span>งบประมาณรวมที่ตั้ง</span><strong>{totals.budget.toFixed(2)}</strong><small>ล้านบาท</small></div>
                  <div className="orange"><span>งบที่ใช้จริงรวม</span><strong>{totals.spent.toFixed(2)}</strong><small>ล้านบาท</small></div>
                </div>
              </div>
              <div className="table-head"><span>แผนก</span><span>ความคืบหน้างานและงบประมาณ</span><span>คาดว่าเสร็จ</span><span>งบที่ตั้ง</span><span>ใช้จริง</span></div>
              <div className="timeline">
                <div className="overall">
                  <span>%งานซ่อมสะสมรวมทุกแผนก</span>
                  <strong>{totals.progress}%</strong>
                  <small>ประมาณ {formatThaiDate(dateAtProgress(totals.progress))}</small>
                </div>
                <div className="timeline-axis">
                  {reportMonths.map((month) => (
                    <div key={month.date} className="tick" style={{ left: `${datePosition(month.date)}%` }}><b>{month.label}</b><i /></div>
                  ))}
                  <div className="overall-date-point" style={{ left: `${totals.progress}%` }}>
                    <i />
                  </div>
                </div>
              </div>
              <div className="rows">
                {departments.map((d) => {
                  const schedule = schedulePosition(d);
                  const spentPercent = d.budget > 0 ? clamp((d.spent / d.budget) * 100) : 0;
                  const budgetPercent = maxBudget > 0 ? clamp((d.budget / maxBudget) * 100) : 0;
                  return <div className="report-row" key={d.id}>
                    <div className="dept"><span>{d.icon}</span><strong>{d.name}<small>({d.english})</small></strong></div>
                    <div className="charts">
                      <div className="overall-row-marker" aria-hidden="true">
                        <i style={{ left: `${totals.progress}%` }} />
                      </div>
                      <div className="chart-line work">
                        <label>งานซ่อม</label>
                        <div className="bar">
                          <div className="work-stack" style={{ left: `${schedule.left}%`, width: `${schedule.width}%` }}>
                            <div className="work-bar-row plan-row">
                              <span style={{ width: `${clamp(d.plan)}%` }} />
                              <b style={{ left: `${clamp(d.plan)}%` }}>งานตามแผน {clamp(d.plan)}%</b>
                            </div>
                            <div className="work-bar-row actual-row">
                              <span style={{ width: `${clamp(d.actual)}%` }} />
                              <b style={{ left: `${clamp(d.actual)}%` }}>งานที่เกิดจริง {clamp(d.actual)}%</b>
                            </div>
                            <i className="finish-mark">
                              <b>คาดว่าเสร็จ {formatThaiDate(d.finish)}</b>
                            </i>
                          </div>
                        </div>
                      </div>
                      <div className="chart-line budget">
                        <label>งบประมาณ</label>
                        <div className="budget-column">
                          <div className="budget-track">
                            <div className="budget-bar" style={{ width: `${budgetPercent}%` }}>
                              <div style={{ width: `${spentPercent}%` }} />
                            </div>
                            <div
                              className={`budget-readout${spentPercent > 65 ? " align-left" : ""}`}
                              style={{ left: `${budgetPercent * spentPercent / 100}%` }}
                            >
                              ใช้จริง {Math.round(spentPercent)}% · ตั้ง {d.budget.toFixed(2)} · ใช้จริง {d.spent.toFixed(2)} ลบ.
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="finish">{formatThaiDate(d.finish)}</div>
                    <div className="money">{d.budget.toFixed(2)}</div>
                    <div className="money spent">{d.spent.toFixed(2)}</div>
                  </div>
                })}
              </div>
              <div className="legend"><span><i className="hatch" /> งานที่ทำได้จริงสะสม</span><span><i className="outline" /> งานซ่อมที่เหลือ</span><span><i className="blue-line" /> แผน %สะสม</span><span><i className="black-line" /> จริง %สะสม</span><span><i className="gray" /> งบประมาณที่ตั้ง</span><span><i className="dark" /> งบที่ใช้จริง</span></div>
              <p className="note">หมายเหตุ : ข้อมูลหน่วยเป็น ล้านบาท</p>
            </div>
          </div>
        </section>
      </section>
    </main>
  );
}
