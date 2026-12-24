/*
 * Load Shedding Card for Home Assistant
 * https://github.com/juju35/ha-load-shedding-card
 *
 * What an energy coordinator decides, made readable: the loads in the order they are shed, what is limited, shed or
 * waiting to resume, the reason and the resume condition when they are given, and the manual overrides. It only reads:
 * it calls no action, and never guesses what it is not told.
 */

export const VERSION = "__VERSION__";

// Icon paths: the cards draw their icons themselves.
export const ICONS = {
  chevron: "M7.41,8.58L12,13.17L16.59,8.58L18,10L12,16L6,10L7.41,8.58Z",
  expand: "M10,21V19H6.41L10.91,14.5L9.5,13.09L5,17.59V14H3V21H10M14.5,10.91L19,6.41V10H21V3H14V5H17.59L13.09,9.5L14.5,10.91Z",
  collapse: "M19.5,3.09L15,7.59V4H13V11H20V9H16.41L20.91,4.5L19.5,3.09M4,13V15H7.59L3.09,19.5L4.5,20.91L9,16.41V20H11V13H4Z",
  badge: "M12.4 2.2L3 14H9.2L8 22L14.6 14.4V10.4H10.8L14 3.4ZM16.4 10.5H18.6V18.5H16.4ZM20.2 10.5H22.4V18.5H20.2Z",
  hand: "M13 24C9.74 24 6.81 22 5.6 19L2.57 11.37C2.26 10.58 3 9.79 3.81 10.05L4.6 10.31C5.16 10.5 5.62 10.92 5.84 11.47L7.25 15H8V3.25C8 2.56 8.56 2 9.25 2S10.5 2.56 10.5 3.25V12H11.5V1.25C11.5 .56 12.06 0 12.75 0S14 .56 14 1.25V12H15V2.75C15 2.06 15.56 1.5 16.25 1.5C16.94 1.5 17.5 2.06 17.5 2.75V12H18.5V5.75C18.5 5.06 19.06 4.5 19.75 4.5S21 5.06 21 5.75V16C21 20.42 17.42 24 13 24Z",
};
