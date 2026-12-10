import type { CSSProperties } from "react";

export const accountEmailStyles = {
  background: {
    backgroundColor: "rgb(243,244,246)",
    paddingBottom: "2.5rem",
    paddingTop: "2.5rem",
  },
  container: {
    maxWidth: "36rem",
    marginRight: "auto",
    marginLeft: "auto",
    borderRadius: "0.5rem",
    backgroundColor: "rgb(255,255,255)",
    padding: "2.5rem",
  },
  heading: {
    margin: "0px",
    marginBottom: "1.25rem",
    fontSize: "1.5rem",
    lineHeight: 4 / 3,
    fontWeight: 600,
    color: "rgb(16,24,40)",
  },
  text: {
    fontSize: "1rem",
    lineHeight: 1.5,
    marginBottom: "1rem",
    color: "rgb(74,85,101)",
  },
  action: {
    marginBottom: "1.5rem",
    marginTop: "1.5rem",
  },
  button: {
    borderRadius: "0.375rem",
    backgroundColor: "rgb(0,0,0)",
    paddingRight: "24px",
    paddingLeft: "24px",
    paddingBottom: "12px",
    paddingTop: "12px",
    fontSize: "1rem",
    lineHeight: 1.5,
    fontWeight: 600,
    color: "rgb(255,255,255)",
  },
  divider: {
    marginBottom: "2rem",
    marginTop: "2rem",
    borderColor: "rgb(229,231,235)",
  },
  footer: {
    fontSize: "0.75rem",
    lineHeight: 4 / 3,
    margin: "0px",
    color: "rgb(153,161,175)",
  },
} satisfies Record<string, CSSProperties>;
