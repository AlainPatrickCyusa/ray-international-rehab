import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type Status = "present" | "absent" | "late" | "leave";

interface Employee {
  id: string;
  full_name: string | null;
  email: string | null;
  job_title: string | null;
}

interface AttendanceRow {
  id: string;
  employee_id: string;
  attendance_date: string;
  status: Status;
  check_in: string | null;
  check_out: string | null;
  notes: string | null;
}

const STATUS_LABEL: Record<Status, string> = {
  present: "Present",
  absent: "Absent",
  late: "Late",
  leave: "On leave",
};

const STATUS_STYLE: Record<Status, string> = {
  present: "bg-emerald-100 text-emerald-800",
  absent: "bg-red-100 text-red-800",
  late: "bg-amber-100 text-amber-800",
  leave: "bg-sky-100 text-sky-800",
};

const today = () => new Date().toISOString().slice(0, 10);
const thisMonth = () => today().slice(0, 7);
const trimTime = (t: string | null) => (t ? t.slice(0, 5) : "");

const fieldClass =
  "h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring";

// The attendance table is new, so it is not in the generated Supabase types yet.
const db = supabase as any;

export default function AdminAttendance() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [rows, setRows] = useState<AttendanceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  // filters
  const [filterEmployee, setFilterEmployee] = useState("all");
  const [filterMonth, setFilterMonth] = useState(thisMonth());

  // form
  const [employeeId, setEmployeeId] = useState("");
  const [date, setDate] = useState(today());
  const [status, setStatus] = useState<Status>("present");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [notes, setNotes] = useState("");

  const employeeName = useMemo(() => {
    const map = new Map(employees.map((e) => [e.id, e.full_name || e.email || "Unnamed"]));
    return (id: string) => map.get(id) ?? "Unknown";
  }, [employees]);

  const loadEmployees = useCallback(async () => {
    const { data, error } = await db
      .from("profiles")
      .select("id, full_name, email, job_title")
      .order("full_name", { ascending: true });
    if (error) {
      setMessage({ type: "error", text: `Could not load employees: ${error.message}` });
      return;
    }
    setEmployees(data ?? []);
  }, []);

  const loadRows = useCallback(async () => {
    setLoading(true);
    const year = Number(filterMonth.slice(0, 4));
    const month = Number(filterMonth.slice(5, 7));
    const start = `${filterMonth}-01`;
    const end = new Date(Date.UTC(year, month, 0)).toISOString().slice(0, 10);

    let query = db
      .from("attendance_records")
      .select("id, employee_id, attendance_date, status, check_in, check_out, notes")
      .gte("attendance_date", start)
      .lte("attendance_date", end)
      .order("attendance_date", { ascending: false });
    if (filterEmployee !== "all") query = query.eq("employee_id", filterEmployee);

    const { data, error } = await query;
    if (error) {
      setMessage({ type: "error", text: `Could not load attendance: ${error.message}` });
    } else {
      setRows(data ?? []);
    }
    setLoading(false);
  }, [filterEmployee, filterMonth]);

  useEffect(() => {
    loadEmployees();
  }, [loadEmployees]);

  useEffect(() => {
    loadRows();
  }, [loadRows]);

  const resetForm = () => {
    setStatus("present");
    setCheckIn("");
    setCheckOut("");
    setNotes("");
  };

  const handleSave = async () => {
    if (!employeeId) {
      setMessage({ type: "error", text: "Choose an employee first." });
      return;
    }
    if (!date) {
      setMessage({ type: "error", text: "Choose a date." });
      return;
    }
    setSaving(true);
    setMessage(null);
    const { data: userData } = await supabase.auth.getUser();

    const { error } = await db.from("attendance_records").upsert(
      {
        employee_id: employeeId,
        attendance_date: date,
        status,
        check_in: checkIn || null,
        check_out: checkOut || null,
        notes: notes.trim() || null,
        recorded_by: userData.user?.id ?? null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "employee_id,attendance_date" },
    );
    setSaving(false);

    if (error) {
      setMessage({ type: "error", text: `Could not save: ${error.message}` });
      return;
    }
    setMessage({
      type: "ok",
      text: `Saved attendance for ${employeeName(employeeId)} on ${date}.`,
    });
    resetForm();
    loadRows();
  };

  const handleEdit = (row: AttendanceRow) => {
    setEmployeeId(row.employee_id);
    setDate(row.attendance_date);
    setStatus(row.status);
    setCheckIn(trimTime(row.check_in));
    setCheckOut(trimTime(row.check_out));
    setNotes(row.notes ?? "");
    setMessage(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (row: AttendanceRow) => {
    if (!window.confirm(`Delete ${employeeName(row.employee_id)}'s record for ${row.attendance_date}?`)) return;
    const { error } = await db.from("attendance_records").delete().eq("id", row.id);
    if (error) {
      setMessage({ type: "error", text: `Could not delete: ${error.message}` });
      return;
    }
    setMessage({ type: "ok", text: "Record deleted." });
    loadRows();
  };

  const counts = useMemo(() => {
    const c: Record<Status, number> = { present: 0, absent: 0, late: 0, leave: 0 };
    rows.forEach((r) => (c[r.status] += 1));
    return c;
  }, [rows]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">Employee attendance</h2>
        <p className="text-sm text-muted-foreground">
          Record attendance here. Each doctor can see only their own records.
        </p>
      </div>

      {message && (
        <div
          role="status"
          className={`rounded-md border px-4 py-3 text-sm ${
            message.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-800"
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Record form */}
      <div className="rounded-lg border bg-card p-4 space-y-4">
        <h3 className="font-medium">Record attendance</h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className="space-y-1 text-sm">
            <span className="font-medium">Employee</span>
            <select className={fieldClass} value={employeeId} onChange={(e) => setEmployeeId(e.target.value)}>
              <option value="">Select employee…</option>
              {employees.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.full_name || e.email}
                  {e.job_title ? ` (${e.job_title})` : ""}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1 text-sm">
            <span className="font-medium">Date</span>
            <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </label>
          <label className="space-y-1 text-sm">
            <span className="font-medium">Status</span>
            <select className={fieldClass} value={status} onChange={(e) => setStatus(e.target.value as Status)}>
              {(Object.keys(STATUS_LABEL) as Status[]).map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABEL[s]}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1 text-sm">
            <span className="font-medium">Check-in</span>
            <Input type="time" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} />
          </label>
          <label className="space-y-1 text-sm">
            <span className="font-medium">Check-out</span>
            <Input type="time" value={checkOut} onChange={(e) => setCheckOut(e.target.value)} />
          </label>
          <label className="space-y-1 text-sm">
            <span className="font-medium">Notes</span>
            <Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional" />
          </label>
        </div>
        <div className="flex gap-2">
          <Button onClick={handleSave} disabled={saving}>
            {saving ? "Saving…" : "Save attendance"}
          </Button>
          <Button variant="outline" onClick={resetForm} disabled={saving}>
            Clear
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          Saving a date that already has a record for the same employee updates it.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-end gap-4">
        <label className="space-y-1 text-sm">
          <span className="font-medium">Employee</span>
          <select
            className={`${fieldClass} min-w-[14rem]`}
            value={filterEmployee}
            onChange={(e) => setFilterEmployee(e.target.value)}
          >
            <option value="all">All employees</option>
            {employees.map((e) => (
              <option key={e.id} value={e.id}>
                {e.full_name || e.email}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1 text-sm">
          <span className="font-medium">Month</span>
          <Input type="month" value={filterMonth} onChange={(e) => setFilterMonth(e.target.value || thisMonth())} />
        </label>
        <div className="flex flex-wrap gap-2 text-xs">
          {(Object.keys(STATUS_LABEL) as Status[]).map((s) => (
            <span key={s} className={`rounded-full px-3 py-1 font-medium ${STATUS_STYLE[s]}`}>
              {STATUS_LABEL[s]}: {counts[s]}
            </span>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-lg border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Employee</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Check-in</TableHead>
              <TableHead>Check-out</TableHead>
              <TableHead>Notes</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center text-muted-foreground">
                  Loading…
                </TableCell>
              </TableRow>
            ) : rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center text-muted-foreground">
                  No attendance recorded for this selection.
                </TableCell>
              </TableRow>
            ) : (
              rows.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="whitespace-nowrap">{r.attendance_date}</TableCell>
                  <TableCell>{employeeName(r.employee_id)}</TableCell>
                  <TableCell>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLE[r.status]}`}>
                      {STATUS_LABEL[r.status]}
                    </span>
                  </TableCell>
                  <TableCell>{trimTime(r.check_in) || "—"}</TableCell>
                  <TableCell>{trimTime(r.check_out) || "—"}</TableCell>
                  <TableCell className="max-w-[16rem] truncate">{r.notes || "—"}</TableCell>
                  <TableCell className="text-right whitespace-nowrap">
                    <Button size="sm" variant="outline" onClick={() => handleEdit(r)}>
                      Edit
                    </Button>{" "}
                    <Button size="sm" variant="destructive" onClick={() => handleDelete(r)}>
                      Delete
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
