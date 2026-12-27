/**
 * Event types offered on the contact form. The English value is stored whatever
 * the visitor's language is, so staff can sort and filter inquiries by event type.
 */
export const INQUIRY_EVENT_TYPES = [
  { value: "Orthodox Wedding", labelKey: "catORTHODOX_WEDDING" },
  { value: "Baptism & Christening", labelKey: "catBAPTISM_CHRISTENING" },
  { value: "Religious Celebration", labelKey: "catRELIGIOUS_CELEBRATION" },
  { value: "Family Event", labelKey: "catFAMILY_EVENT" },
  { value: "Church Event", labelKey: "catCHURCH_EVENT" },
  {
    value: "Corporate & Institutional",
    labelKey: "catCORPORATE_INSTITUTIONAL",
  },
] as const;

export const OTHER_EVENT_TYPE = "Other";
