// The eight survey questions, in reading order. The page prints them and the
// crowd script draws them, so both always show the same answers.
import { meta, hours, team, pay, countries, builds, hosting, stuck, sentiment, sentimentScale, type Count } from './survey';

export type Formation = 'columns' | 'blobs' | 'queues' | 'map' | 'disc' | 'level' | 'forward' | 'scale';

export interface Answer {
  label: string;
  /** What the answer list prints, one entry per column. */
  cells: string[];
  /** Said under the crowd while this answer is selected. */
  readout: string;
  /** People per group, in the order the formation expects. Sums to every respondent. */
  groups: number[];
  /** 2024 share, where it was asked before. */
  before?: number;
}

export interface Question {
  id: string;
  nav: string;
  prompt: string;
  lede?: string;
  /** The full counts for the appendix. Without them it prints every answer's groups. */
  counts?: Count[];
  note: string;
  columns: string[];
  formation: Formation;
  /** Index of the answer that is lit when the page opens. */
  lit: number;
  /** Names for the groups, when the groups are not the answers themselves. */
  groupLabels?: string[];
  answers: Answer[];
}

const total = meta.respondents;
const n = (value: number) => value.toLocaleString('en-US');
const pct = (value: number) => Math.round((value / total) * 100);
const people = (share: number) => Math.round((share / 100) * total);

const single = (bars: Count[]): Answer[] =>
  bars.map((bar) => ({
    label: bar.label,
    cells: [`${pct(bar.value)}%`],
    readout: `${bar.label}: ${n(bar.value)} people, ${pct(bar.value)}%.`,
    groups: bars.map((b) => b.value),
  }));

export const questions: Question[] = [
  {
    id: 'hours', nav: 'Hours', prompt: 'How many hours a week do you spend on your site?',
    note: 'Hours per week', columns: ['Share'], formation: 'columns', lit: 1, counts: hours, answers: single(hours),
  },
  {
    id: 'team', nav: 'Team size', prompt: 'How big is your team?',
    lede: 'Most respondents work alone or on teams of up to ten.',
    note: 'People', columns: ['Share'], formation: 'blobs', lit: 0, counts: team, answers: single(team),
  },
  {
    id: 'pay', nav: 'Cost', prompt: 'What would you pay each month to run it?',
    note: 'Hosting, domain, and tools together', columns: ['Share'], formation: 'queues', lit: 2, counts: pay, answers: single(pay),
  },
  {
    id: 'country', nav: 'Country', prompt: 'Where are you based?',
    note: 'Top responses', columns: ['Share'], formation: 'map', lit: 0, counts: countries, answers: single(countries),
  },
  {
    id: 'build', nav: 'Build', prompt: 'How did you build it, and would you do it that way again?',
    note: 'Sorted by “Would again”', columns: ['Share', 'Would again'], formation: 'disc', lit: 3, counts: builds,
    groupLabels: ['Built it this way, would again', 'Built it this way, would not', 'Built it another way'],
    answers: builds.map((build) => {
      const again = Math.round((build.value * build.again) / 100);
      return {
        label: build.label, cells: [`${pct(build.value)}%`, `${build.again}%`],
        readout: `${build.label}: ${n(build.value)} people, and ${build.again}% of them would do it again.`,
        groups: [again, build.value - again, total - build.value],
      };
    }),
  },
  {
    id: 'hosting', nav: 'Hosting', prompt: 'Where is your site hosted?',
    note: 'Change in points since 2024', columns: ['Share', 'Change'], formation: 'level', lit: 2, counts: hosting,
    groupLabels: ['Hosted here', 'Hosted elsewhere'],
    answers: hosting.map((host) => ({
      label: host.label,
      cells: [`${pct(host.value)}%`, host.change > 0 ? `+${host.change}` : `−${-host.change}`],
      readout: `${host.label}: ${pct(host.value)}% (${pct(host.value) - host.change}% in 2024).`,
      groups: [host.value, total - host.value],
      before: pct(host.value) - host.change,
    })),
  },
  {
    id: 'stuck', nav: 'Getting stuck', prompt: 'Where do you get stuck most?',
    note: 'One answer each', columns: ['Share'], formation: 'forward', lit: 0, counts: stuck,
    groupLabels: ['Stuck here', 'Stuck elsewhere'],
    answers: stuck.map((item) => ({
      label: item.label, cells: [`${pct(item.value)}%`],
      readout: `${item.label}: ${n(item.value)} people, ${pct(item.value)}%.`,
      groups: [item.value, total - item.value],
    })),
  },
  {
    id: 'sentiment', nav: 'Mood', prompt: 'How do you feel about having a website?',
    note: 'Agree or strongly agree', columns: ['Agree'], formation: 'scale', lit: 0,
    groupLabels: sentimentScale,
    answers: sentiment.map(({ statement, values }) => {
      const groups = values.slice(0, 4).map(people);
      return {
        label: statement, cells: [`${values[3] + values[4]}%`],
        readout: `${values[3] + values[4]}% agree, ${values[2]}% are neutral, ${values[0] + values[1]}% disagree.`,
        groups: [...groups, total - groups.reduce((a, b) => a + b, 0)],
      };
    }),
  },
];
