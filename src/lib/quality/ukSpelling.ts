const MAP: Record<string, string> = {
  "color": "colour",
  "colors": "colours",
  "honor": "honour",
  "honored": "honoured",
  "honoring": "honouring",
  "organize": "organise",
  "organizing": "organising",
  "analyze": "analyse",
  "analyzing": "analysing",
  "realize": "realise",
  "realized": "realised",
  "realizing": "realising",
  "recognize": "recognise",
  "recognized": "recognised",
  "recognizing": "recognising",
  "apologize": "apologise",
  "apologized": "apologised",
  "apologizing": "apologising",
  "practice": "practise", // verb only
  "favor": "favour",
  "favorite": "favourite",
  "behavior": "behaviour",
  "neighbor": "neighbour",
  "center": "centre",
  "fiber": "fibre",
  "defense": "defence",
  "offense": "offence",
  "gray": "grey",
  "catalog": "catalogue",
  "dialog": "dialogue",
  "traveling": "travelling",
  "traveled": "travelled",
  "labeled": "labelled",
  "canceled": "cancelled",
  "fulfill": "fulfil",
  "enrollment": "enrolment",
};

export function toUK(text: string) {
  // conservative replace: whole words only, lower/sentence case safe
  return text.replace(/\b([A-Za-z]+)\b/g, (w) => {
    const lower = w.toLowerCase();
    if (MAP[lower]) {
      const rep = MAP[lower];
      // preserve capitalisation of first letter if needed
      if (w[0] === w[0].toUpperCase()) return rep[0].toUpperCase() + rep.slice(1);
      return rep;
    }
    return w;
  });
}
