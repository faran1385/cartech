import { FLOOR } from "@/components/character/math";

/** A small roadside mailbox. Its hinged front opens toward the character. */
export function Mailbox() {
  return (
    <g strokeWidth="2.4">
      <path d={`M286 ${FLOOR - 55}V${FLOOR}`} className="stroke-muted" fill="none" />
      <path d={`M274 ${FLOOR}H298`} className="stroke-muted" fill="none" />
      <path
        d={`M286 ${FLOOR - 92}V${FLOOR - 66}Q286 ${FLOOR - 54} 298 ${FLOOR - 54}H346V${FLOOR - 92}Q346 ${FLOOR - 108} 330 ${FLOOR - 108}H302Q286 ${FLOOR - 108} 286 ${FLOOR - 92}Z`}
        className="fill-surface stroke-foreground"
      />
      <path
        d={`M294 ${FLOOR - 93}H338V${FLOOR - 66}H294Z`}
        className="fill-background stroke-muted"
        strokeWidth="1.5"
      />
      <g data-p="mailInside" opacity="0" className="stroke-brand-action" fill="none">
        <path d={`M303 ${FLOOR - 86}H329M303 ${FLOOR - 80}H322`} strokeDasharray="3 4" />
      </g>
      <g data-p="mailDoor">
        <path
          d={`M286 ${FLOOR - 94}H346V${FLOOR - 65}H286Z`}
          className="fill-surface stroke-foreground"
        />
        <path d={`M294 ${FLOOR - 86}H337`} className="stroke-muted" strokeWidth="1.5" />
        <circle cx="337" cy={FLOOR - 79} r="2.5" className="fill-brand-action" />
      </g>
      <path d={`M282 ${FLOOR - 103}L282 ${FLOOR - 113}L305 ${FLOOR - 113}`} className="stroke-muted" fill="none" />
      <path d={`M282 ${FLOOR - 113}L305 ${FLOOR - 113}`} className="stroke-brand-action" strokeWidth="4" fill="none" />
    </g>
  );
}
