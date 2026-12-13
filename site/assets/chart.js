const nf = new Intl.NumberFormat('ja-JP', { maximumFractionDigits: 2 });

export const number = value => value == null ? 'データなし' : nf.format(value);
export const withUnit = (value, unit) => value == null ? 'データなし' : `${number(value)}${unit ?? ''}`;
export const signed = (value, unit) => value == null ? 'データなし' : `${value > 0 ? '+' : ''}${withUnit(value, unit)}`;
export const yearLabel = evidence => evidence.year == null ? '年不明' : `${evidence.year}${evidence.year_label}`;
export const xml = value => String(value).replace(/[&<>"']/g, char =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[char]);

function compact(value) {
  if (value == null) return 'データなし';
  return Math.abs(value) >= 10_000 ? `${number(value / 10_000)}万` : number(value);
}

export function barChart({ bars, lower = 0, upper, unit, title }, width, height, {
  id = 'plot', small = width < 300, measureValue,
} = {}) {
  const left = small ? 52 : 76;
  const right = width - (small ? 8 : 20);
  const bottom = height - (small ? 30 : 36);
  const stepX = (right - left) / bars.length;
  const valueSize = small ? 14 : 17;
  const labels = bars.map(({ value }) => unit === '%' ? withUnit(value, unit)
    : small && bars.length > 2 ? compact(value) : number(value));
  const widths = measureValue ? labels.map(label => measureValue(label, valueSize)) : [];
  const barCenters = bars.map((_, index) => left + stepX * (index + .5));
  const valueCenters = barCenters.map((x, index) => {
    const inset = (widths[index] ?? 0) / 2 + 2;
    return Math.min(width - inset, Math.max(inset, x));
  });
  const stagger = widths.some((width, i) => i > 0 &&
    (widths[i - 1] + width) / 2 + 4 > valueCenters[i] - valueCenters[i - 1]);
  const firstLabel = 20;
  const labelGap = valueSize + 14;
  const top = stagger ? firstLabel + labelGap + 16 : 40;
  const scaleY = value => bottom - (value - lower) / (upper - lower) * (bottom - top);
  const barWidth = Math.min(148, Math.round(stepX * (small && bars.length === 2 ? .92 : .72)));
  const textSize = small ? 12 : 15;
  const ticks = Array.from({ length: 5 }, (_, i) => {
    const value = lower + (upper - lower) * i / 4;
    const y = scaleY(value);
    const label = compact(value);
    return `<path d="M${left} ${y}H${right}" stroke="${i === 0 ? '#526a63' : '#c9d8d2'}"/>
      <text class="tick" x="${left - 7}" y="${y + 4}" text-anchor="end" font-size="${textSize}">${xml(label)}</text>`;
  }).join('');
  const shapes = bars.map(({ label, length }, index) => {
    const x = barCenters[index];
    const valueX = valueCenters[index];
    const shortLabel = small ? label.replace(/^(\d{4})年(度)?$/, '$1') : label;
    const y = length == null ? bottom : scaleY(lower + length);
    const labelY = stagger ? firstLabel + (index % 2) * labelGap : y - 7;
    const leader = stagger && length != null
      ? `<path d="M${valueX} ${labelY + 3}L${x} ${y}" stroke="#66877d" stroke-dasharray="2 3"/>`
      : '';
    return `${length == null ? '' : `<rect x="${x - barWidth / 2}" y="${y}" width="${barWidth}" height="${bottom - y}" rx="2"
      fill="#176b5b"/>`}${leader}
      <text class="value" x="${valueX}" y="${labelY}" text-anchor="middle" font-size="${valueSize}">${xml(labels[index])}</text>
      <text x="${x}" y="${bottom + 20}" text-anchor="middle" font-size="${textSize}">${xml(shortLabel)}</text>`;
  }).join('');
  const breakMark = lower > 0
    ? `<path d="M${left - 3} ${bottom - 3}l6 -4m-6 0l6 -4" stroke="#176b5b" stroke-width="2" fill="none"/>`
    : '';
  return `<svg class="chart-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}"
    role="img" aria-labelledby="${id}-title ${id}-description">
    <title id="${id}-title">${xml(title)}</title>
    <desc id="${id}-description">${xml(`目盛りは${withUnit(lower, unit)}から。` + bars.map(b => `${b.label} ${withUnit(b.value, unit)}`).join('、'))}</desc>
    <text class="tick" x="${stagger ? 12 : left}" y="16" font-size="${textSize}">${xml(unit)}</text>
    ${ticks}<path class="vertical-axis" d="M${left} ${top}V${bottom}" stroke="#526a63"/>${breakMark}${shapes}
  </svg>`;
}

export function chartOptions(id, run, question) {
  const { result } = run;
  let bars;
  let title;
  let unit = result.values[0]?.unit ?? '人';
  if (id === 'Q5') {
    const value = result.values[0];
    bars = [value.numerator, value.denominator].map((observation, index) => ({
      label: index === 1 ? '住民全員' : run.conditions.year === 'aligned' ? '15歳未満' : '児童数',
      value: observation.value, length: observation.value,
    }));
    unit = '人';
    title = '割り算に使う人数';
  } else if (id === 'Q6') {
    const distinct = new Map(result.values.map(v => [v.numerator.evidence.year, v]));
    bars = [...distinct.entries()].sort(([left], [right]) => left - right).map(([, v]) => ({
      label: yearLabel(v.numerator.evidence), value: v.value, length: v.value,
    }));
    title = '各年度の小学校児童数';
  } else {
    bars = result.values.map((v, index) => ({
      label: question.labels[index], value: v.value, length: result.axis ? result.axis.lengths[index] : v.value,
    }));
    title = id === 'Q3' ? '総人口'
      : id === 'Q4' ? '小学校児童数'
      : unit === '%' ? '15歳未満の割合' : '15歳未満の人数';
  }
  const lower = result.axis?.lower ?? 0;
  const highest = Math.max(1, ...bars.map(bar => bar.value ?? 0));
  const magnitude = 10 ** Math.floor(Math.log10(highest));
  const rawStep = highest / 4;
  const base = magnitude / 10;
  const stepMagnitude = 10 ** Math.floor(Math.log10(rawStep));
  const step = [1, 1.25, 1.5, 2, 2.5, 3, 4, 5, 6, 7.5, 10]
    .map(multiplier => multiplier * stepMagnitude).find(tick => tick >= rawStep);
  const upper = result.axis ? Math.ceil(highest / base) * base : step * 4;
  return { bars, title, unit, lower, upper };
}
