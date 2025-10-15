import moment from "moment";
import React from "react";

import { useToast as useToastify } from "@volkenomakers/toast";

export function format_date(date: string | moment.Moment) {
  return moment(date).format("dddd Do MMMM YYYY - h:mm A");
}

export function format_date2(date: string | moment.Moment) {
  return moment(date).format("dddd Do MMMM YYYY");
}

export function getNow() {
  return moment().set("seconds", 0).set("milliseconds", 0);
}

export function format_date_time(date: string | moment.Moment) {
  return moment(date).format("L - h:mm A");
}

export function getDurrationDays(
  debut: string | moment.Moment,
  fin: string | moment.Moment
) {
  const mDate = moment(fin);
  const now = moment(debut);
  if (mDate < now) return "0";
  return Math.abs(now.diff(mDate, "days"));
}

export function useToast() {
  const t = useToastify();
  const show = React.useCallback(
    (message: string, error = false) => {
      if (error) {
        t.error(message);
      } else {
        t.success(message);
      }
    },
    [t]
  );

  return show;
}

export function getDateLabel(date: string | moment.Moment) {
  if (typeof date === "string") {
    date = moment(date);
  }
  if (moment().format("L") === date.format("L")) return "Ajourd'hui";
  if (moment().add(-1, "days").format("L") === date.format("L")) {
    return "Hier";
  }
  if (moment().add(1, "days").format("L") === date.format("L")) {
    return "Demain";
  }
  return date.format("ddd DD MMM");
}

function validDate(date: moment.Moment) {
  return date && date.isValid();
}

function getTimeData(start: string, end: string) {
  const d1 = moment(start, "HH:mm");
  const d2 = moment(end, "HH:mm");
  const data: string[] = [];
  if (![30, 0].includes(parseInt(d1.format("mm"), 10))) {
    d1.set("minutes", 0);
  }
  if (![30, 0].includes(parseInt(d1.format("mm"), 10))) {
    d2.set("minutes", 0);
  }
  if (validDate(d1) && validDate(d2)) {
    let ended = d1 >= d2;
    while (ended === false) {
      data.push(d1.format("HH:mm"));
      d1.add(60, "minutes");
      ended = d1 >= d2;
    }
  }
  return data;
}

export function getHours(hours: string[][]) {
  let finalHours: string[] = [];
  for (let [start, end] of hours) {
    finalHours = [...finalHours, ...getTimeData(start, end)];
  }
  finalHours = Array.from(new Set(finalHours));

  return finalHours.sort((a, b) => tn(a) - tn(b));
}
export const tn = (s: string) => {
  const [mm, ss] = s.split(":");
  return parseInt(mm) + parseInt(ss) / 60;
};
export function cmpDate(date1: moment.Moment, date2: moment.Moment) {
  return date1.format("L") === date2.format("L");
}

export function isDateSup(date1: moment.Moment, date2: moment.Moment) {
  return (
    moment(date1.format("YYYY-MM-DD"), "YYYY-MM-DD") >
    moment(date2.format("YYYY-MM-DD"), "YYYY-MM-DD")
  );
}
export function isDateSupEq(date1: moment.Moment, date2: moment.Moment) {
  return (
    moment(date1.format("YYYY-MM-DD"), "YYYY-MM-DD") >=
    moment(date2.format("YYYY-MM-DD"), "YYYY-MM-DD")
  );
}

export function getDateFromDH(date: string, hour: string) {
  return moment(`${date} ${hour}`, "YYYY-MM-DD HH:mm");
}
