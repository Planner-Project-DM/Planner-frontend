import {useContext, useMemo, useState} from "react";
import dayjs from "dayjs";
import CircularProgress from "@mui/material/CircularProgress";
import {CurrencyContext} from "../api/CurrencyContext.jsx";
import ConfirmModal from "../components/ConfirmModal.jsx";

const WEEKDAYS = ["P", "W", "Ś", "C", "P", "S", "N"];

export default function Summary({activeTrip, schedules, finishTrip, setSnackbar}) {
    const {currency} = useContext(CurrencyContext);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [finishing, setFinishing] = useState(false);

    const startRaw = activeTrip?.startDate;
    const endRaw = activeTrip?.endDate;

    const tripDays = useMemo(() => {
        const start = dayjs(startRaw);
        const end = dayjs(endRaw);
        if (!startRaw || !endRaw || !start.isValid() || !end.isValid() || end.isBefore(start, "day")) return [];
        const count = end.diff(start, "day") + 1;
        return Array.from({length: count}, (_, i) => start.add(i, "day"));
    }, [startRaw, endRaw]);

    const plannedDays = useMemo(() => {
        return new Set((schedules || []).map(s => dayjs(s.startDate ?? s.start ?? s.date).format("YYYY-MM-DD")));
    }, [schedules]);

    const plannedCount = tripDays.filter(d => plannedDays.has(d.format("YYYY-MM-DD"))).length;
    const leadingBlanks = tripDays.length > 0 ? (tripDays[0].day() + 6) % 7 : 0;

    const money = (value) => new Intl.NumberFormat("pl-PL", {style: "currency", currency}).format(value || 0);
    const budget = activeTrip?.budget || 0;
    const spent = activeTrip?.actualCost || 0;
    const left = budget - spent;
    const percent = budget > 0 ? Math.min((spent / budget) * 100, 100) : 0;
    const overBudget = budget > 0 && spent > budget;

    const isFinished = activeTrip?.status === "COMPLETED";

    const today = dayjs().startOf("day");
    const daysWord = (n) => (n === 1 ? "dzień" : "dni");

    let statusLabel = "Zaplanowana";
    if (isFinished) {
        statusLabel = "Odbyta";
    } else if (tripDays.length > 0) {
        const first = tripDays[0];
        const last = tripDays[tripDays.length - 1];
        if (today.isBefore(first, "day")) {
            const n = first.diff(today, "day");
            statusLabel = `Za ${n} ${daysWord(n)}`;
        } else if (today.isAfter(last, "day")) {
            statusLabel = "Termin minął";
        } else {
            statusLabel = `Dzień ${today.diff(first, "day") + 1} z ${tripDays.length}`;
        }
    }

    const stats = [
        {label: "Dni podróży", value: tripDays.length || "—"},
        {label: "Zaplanowane", value: tripDays.length ? `${plannedCount}/${tripDays.length}` : "—"},
        {label: overBudget ? "Ponad budżet" : "Zostało", value: money(Math.abs(left)), wide: true},
    ];

    async function handleFinish() {
        setConfirmOpen(false);
        setFinishing(true);
        try {
            await finishTrip();
            setSnackbar({open: true, message: "Podróż oznaczona jako odbyta.", severity: "success"});
        } catch (error) {
            setSnackbar({
                open: true,
                message: error.response?.data?.message || "Nie udało się zakończyć podróży!",
                severity: "error"
            });
        } finally {
            setFinishing(false);
        }
    }

    if (!activeTrip) {
        return (
            <div className="flex h-full w-full justify-center items-center p-2 lg:p-5">
                <p className="text-text-muted font-semibold text-center">Wybierz podróż, żeby zobaczyć podsumowanie.</p>
            </div>
        );
    }

    return (
        <div className="flex h-full w-full justify-center p-2 lg:p-5 overflow-y-hidden">
            <div className="flex flex-col h-full w-full bg-bg-funds-card rounded-2xl shadow-md gap-4 lg:gap-6 p-4 lg:p-6 overflow-y-scroll [&::-webkit-scrollbar]:hidden pb-24 lg:pb-6">

                <div className={"rounded-2xl text-white p-5 lg:p-8 flex flex-col gap-3 bg-gradient-to-br " +
                    (isFinished ? "from-green-600 to-green-500" : "from-blue-500 to-blue-400")}>
                    <span className="self-start bg-white/20 px-3 py-1 rounded-full text-xs lg:text-sm font-medium">
                        {statusLabel}
                    </span>
                    <h2 className="text-3xl lg:text-5xl font-bold tracking-wide capitalize break-words">
                        {activeTrip.destination || activeTrip.name || "Podróż"}
                    </h2>
                    <p className="text-white/80 text-sm lg:text-base">
                        {activeTrip.name}
                        {tripDays.length > 0 && ` • ${tripDays[0].format("DD.MM.YYYY")} – ${tripDays[tripDays.length - 1].format("DD.MM.YYYY")}`}
                    </p>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
                    {stats.map((s) => (
                        <div key={s.label}
                             className={"bg-bg-card border border-border-col rounded-2xl p-3 lg:p-4 flex flex-col " +
                                 (s.wide ? "col-span-2" : "")}>
                            <p className="text-xs lg:text-sm text-text-secondary font-medium">{s.label}</p>
                            <p className="text-xl lg:text-3xl font-bold text-text-main mt-1 whitespace-nowrap">{s.value}</p>
                        </div>
                    ))}
                </div>

                <div className="flex flex-col lg:grid lg:grid-cols-2 gap-4 lg:gap-6">

                    <div className="bg-bg-card border border-border-col rounded-2xl p-4 lg:p-5 flex flex-col gap-3">
                        <h3 className="font-bold text-lg lg:text-xl text-text-main">Zaplanowane dni</h3>
                        {tripDays.length === 0 ? (
                            <p className="text-text-muted text-sm">Ustaw daty podróży, żeby zobaczyć kalendarz.</p>
                        ) : (
                            <>
                                <div className="grid grid-cols-7 gap-1 lg:gap-2 text-center">
                                    {WEEKDAYS.map((d, i) => (
                                        <div key={i} className="text-xs font-bold text-text-muted">{d}</div>
                                    ))}
                                    {Array.from({length: leadingBlanks}, (_, i) => <div key={`blank-${i}`}/>)}
                                    {tripDays.map((day) => {
                                        const planned = plannedDays.has(day.format("YYYY-MM-DD"));
                                        return (
                                            <div key={day.format("YYYY-MM-DD")}
                                                 title={day.format("DD.MM.YYYY")}
                                                 className={"h-8 lg:h-9 flex items-center justify-center rounded-lg text-xs lg:text-sm " +
                                                     (planned ? "bg-accent text-white font-bold" : "bg-bg-input text-text-main")}>
                                                {day.date()}
                                            </div>
                                        );
                                    })}
                                </div>
                                <p className="text-xs lg:text-sm text-text-secondary">
                                    Zaplanowane: {plannedCount} z {tripDays.length} dni
                                </p>
                            </>
                        )}
                    </div>

                    <div className="bg-bg-card border border-border-col rounded-2xl p-4 lg:p-5 flex flex-col gap-3">
                        <h3 className="font-bold text-lg lg:text-xl text-text-main">Wydatki</h3>
                        <div className="flex flex-col gap-1 text-sm lg:text-base">
                            <div className="flex justify-between text-text-main">
                                <p className="font-bold">Budżet:</p>
                                <p className="font-bold">{money(budget)}</p>
                            </div>
                            <div className="flex justify-between">
                                <p className="text-text-secondary font-bold">Wydano:</p>
                                <p className="text-accent font-bold">{money(spent)}</p>
                            </div>
                            <div className="flex justify-between text-text-main">
                                <p className="font-bold">{overBudget ? "Ponad budżet:" : "Zostało:"}</p>
                                <p className={"font-bold " + (overBudget ? "text-red-600" : "")}>{money(Math.abs(left))}</p>
                            </div>
                        </div>
                        <div className="relative inline-flex self-center my-2">
                            <CircularProgress variant="determinate" value={100} size={120} thickness={4}
                                              sx={{color: "var(--bg-input)", position: "absolute"}}/>
                            <CircularProgress variant="determinate" value={percent} size={120} thickness={4}
                                              sx={{
                                                  color: overBudget ? "#dc2626" : "#367EFA",
                                                  "& .MuiCircularProgress-circle": {strokeLinecap: "round"}
                                              }}/>
                            <div className="absolute inset-0 flex items-center justify-center">
                                <span className="text-xl font-bold text-text-main">
                                    {budget > 0 ? `${Math.round(percent)}%` : "—"}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mt-auto flex justify-center">
                    <button disabled={isFinished || finishing}
                            onClick={() => setConfirmOpen(true)}
                            className={"w-full lg:w-72 h-12 border-2 border-green-600 text-white hover:border-green-700 " +
                                "rounded-xl bg-green-500 hover:bg-green-600 transition duration-150 ease-out hover:ease-in " +
                                "text-sm lg:text-base disabled:opacity-60 disabled:cursor-not-allowed"}>
                        {isFinished ? "Podróż odbyta" : "Zakończ podróż"}
                    </button>
                </div>
            </div>

            <ConfirmModal
                open={confirmOpen}
                onClose={() => setConfirmOpen(false)}
                onConfirm={handleFinish}
                title="Zakończyć podróż?"
                text="Podróż zostanie oznaczona jako odbyta."
                confirmLabel="Zakończ"
            />
        </div>
    );
}