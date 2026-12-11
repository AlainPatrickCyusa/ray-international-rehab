import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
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

interface AttendanceRow {
  id: string;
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

const thisMonth = () => new Date().toISOString().slice(0, 7);
const trimTime = (t: string | null) => (t ? t.slice(0, 5) : "");

// The attendance table is new, so it is not in the generated Supabase types yet.
const db = supabase as any;

export default function MyAttendance() {
  const [rows, setRows] = useState<AttendanceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [month, setMonth] = useState(thisMonth());

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    const { data: userData } = await supabase.auth.getUser();
    const userId = userData.user?.id;
    if (!userId) {
      setError("You need to be signed in to see your attendance.");
      setLoading(false);
      return;
    }

    const year = Number(month.slice(0, 4));
    const monthNumber = Number(month.slice(5, 7));
    const start = `${month}-01`;
    const end = new Date(Date.UTC(year, monthNumber, 0)).toISOString().slice(0, 10);

    // The employee_id filter is explicit, and the database policy also
    // guarantees a doctor can only ever read their own rows.
    const { data, error: err } = await db
      .from("attendance_records")
      .select("id, attendance_date, status, check_in, check_out, notes")
      .eq("employee_id", userId)
      .gte("attendance_date", start)
      .lte("attendance_date", end)
      .order("attendance_date", { ascending: false });

    if (err) setError(`Could not load your attendance: ${err.message}`);
    else setRows(data ?? []);
    setLoading(false);
  }, [month]);

  useEffect(() => {
    load();
  }, [load]);

  const counts = useMemo(() => {
    const c: Record<Status, number> = { present: 0, absent: 0, late: 0, leave: 0 };
    rows.forEach((r) => (c[r.status] += 1));
    return c;
  }, [rows]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">My attendance</h2>
        <p className="text-sm text-muted-foreground">
          Attendance recorded for you by the admin. Only you can see this.
        </p>
      </div>

      <div className="flex flex-wrap items-end gap-4">
        <label className="space-y-1 text-sm">
          <span className="font-medium">Month</span>
          <Input type="month" value={month} onChange={(e) => setMonth(e.target.value || thisMonth())} />
        </label>
        <div className="flex flex-wrap gap-2 text-xs">
          {(Object.keys(STATUS_LABEL) as Status[]).map((s) => (
            <span key={s} className={`rounded-full px-3 py-1 font-medium ${STATUS_STYLE[s]}`}>
              {STATUS_LABEL[s]}: {counts[s]}
            </span>
          ))}
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      <div className="rounded-lg border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Check-in</TableHead>
              <TableHead>Check-out</TableHead>
              <TableHead>Notes</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">
                  Loading…
                </TableCell>
              </TableRow>
            ) : rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">
                  No attendance recorded for this month yet.
                </TableCell>
              </TableRow>
            ) : (
              rows.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="whitespace-nowrap">{r.attendance_date}</TableCell>
                  <TableCell>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLE[r.status]}`}>
                      {STATUS_LABEL[r.status]}
                    </span>
                  </TableCell>
                  <TableCell>{trimTime(r.check_in) || "—"}</TableCell>
                  <TableCell>{trimTime(r.check_out) || "—"}</TableCell>
                  <TableCell>{r.notes || "—"}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
