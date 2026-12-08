import {
  Document,
  Link,
  Page,
  Path,
  StyleSheet,
  Svg,
  Text,
  View,
} from "@react-pdf/renderer";
import type { ReactNode } from "react";
import { find } from "linkifyjs";

import { iconPaths, isIconNetwork } from "~/components/icons/paths";
import {
  fonts,
  palette,
  printRootFontSizePt,
  tokens,
  toPt as tokenToPt,
} from "~/css/tokens";
import { maskText } from "~/utilities/mask";

import { TECHNOLOGY_COUNT, type CvResume } from "../resume";
import { registerPdfFonts } from "./fonts";

registerPdfFonts();

// The print stylesheet lays a 210mm-wide page into the 170mm left between
// 2cm margins, so browsers shrink it to fit. Match that scale so the PDF looks
// like printing the page did.
const PRINT_FIT = 170 / 210;
const ROOT = printRootFontSizePt * PRINT_FIT;
const toPt = (value: string) => tokenToPt(value, ROOT);

// A4, mirroring the "[start] 1fr [main] 1fr [sub] 1.5fr 1.5fr" grid in grid.css.ts
const PAGE = {
  width: 595.28,
  marginX: 56.69 + toPt(tokens.bodyMargin),
  marginTop: 15,
  marginBottom: 28,
};
const GAP = toPt(tokens.columnGap);
const CONTENT = PAGE.width - PAGE.marginX * 2;
const FR = (CONTENT - GAP * 3) / 5;
const COL = {
  start: FR,
  main: FR,
  sub: FR * 3 + GAP,
  mainToEnd: FR * 4 + GAP * 2,
};

const RHYTHM = toPt(tokens.rhythmVertical);
const LINE = toPt(tokens.lineHeightBody);
const SERIF_SIZE = ROOT * 1.05;
// "2ch" in Calluna, whose zero is 0.56em wide
const INDENT = SERIF_SIZE * 1.12;
// cv.css.ts technologyList gap; with 12 items browsers balance it to 3 columns
const TECH_GAP = toPt("6.8em");

const styles = StyleSheet.create({
  page: {
    paddingHorizontal: PAGE.marginX,
    paddingTop: PAGE.marginTop,
    paddingBottom: PAGE.marginBottom,
    fontFamily: fonts.sans,
    fontSize: ROOT,
    lineHeight: LINE / ROOT,
    color: palette.body,
    // Ligatures like "fi" lose their text in copy/paste and CV-parsing tools
    fontFeatureSettings: { liga: false },
  },
  sections: { gap: toPt(tokens.rhythmVertical2) },
  row: { flexDirection: "row", gap: GAP },
  rows: { gap: RHYTHM },
  main: { width: COL.main },
  // short labels don't wrap on the site, they spill into the column gap
  info: { width: COL.main + GAP / 2 },
  sub: { width: COL.sub },
  mainToEnd: { width: COL.mainToEnd, gap: RHYTHM },
  divider: {
    borderTopWidth: toPt(tokens.sectionDecorationWidth),
    borderTopColor: palette.ice,
    paddingTop: toPt("0.45rem"),
    marginTop: -toPt("0.45rem"),
  },
  heading: {
    width: COL.start,
    textAlign: "right",
    fontSize: toPt(tokens.headerSize),
    fontWeight: 300,
    // headings inherit the body's fixed line height on the site
    lineHeight: LINE / toPt(tokens.headerSize),
    // react-pdf sits large text lower in a tight line box than browsers do,
    // so pull up rather than push down to land on the same baseline as print
    marginTop: -toPt(tokens.headerMarginTop),
  },
  start: { width: COL.start },
  name: {
    // nowrap on the site: a name wider than the column overflows to the right
    width: COL.start + GAP,
    fontSize: toPt(tokens.headerSize),
    fontWeight: 300,
    paddingTop: toPt(tokens.headerSize) * 0.5,
  },
  // nowrap on the site, so give the longest line (the email) a little room
  profiles: {
    width: COL.start + GAP / 3,
    marginRight: -GAP / 3,
    alignItems: "flex-end",
  },
  // the inline icons make these lines slightly taller than plain text
  profile: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    paddingTop: 1,
  },
  link: { color: palette.ice, textDecoration: "underline" },
  serif: {
    fontFamily: fonts.serif,
    fontSize: SERIF_SIZE,
    lineHeight: LINE / SERIF_SIZE,
  },
  paragraphGap: { marginBottom: RHYTHM },
  list: { paddingLeft: 0 },
  listItem: { flexDirection: "row" },
  bullet: { position: "absolute", left: -7, color: palette.fire },
  technologies: { flexDirection: "row", gap: TECH_GAP },
  technologyColumn: { width: (COL.mainToEnd - TECH_GAP * 2) / 3 },
});

/** Split text into plain strings and links, like Linkify does on the site */
function linkify(text: string, mask: boolean): ReactNode[] {
  const parts: ReactNode[] = [];
  let index = 0;

  for (const { start, end, href, value } of find(text, {
    defaultProtocol: "https",
  })) {
    parts.push(text.slice(index, start));
    parts.push(
      mask ? (
        maskText(value)
      ) : (
        <Link key={start} src={href} style={styles.link}>
          {value}
        </Link>
      ),
    );
    index = end;
  }

  parts.push(text.slice(index));

  return mask
    ? parts.map((part) => (typeof part === "string" ? maskText(part) : part))
    : parts;
}

function Paragraphs({
  text,
  indent = false,
  mask = false,
}: {
  text: string;
  indent?: boolean;
  mask?: boolean;
}) {
  const paragraphs = text.split("\n\n");

  return paragraphs.map((paragraph, index) => (
    <Text
      key={paragraph}
      style={[
        styles.serif,
        !indent && index < paragraphs.length - 1 ? styles.paragraphGap : {},
        indent && index > 0 ? { textIndent: INDENT } : {},
      ]}
    >
      {linkify(paragraph, mask)}
    </Text>
  ));
}

function Bullets({ items, serif }: { items: string[]; serif?: boolean }) {
  return (
    <View style={styles.list}>
      {items.map((item) => (
        <View key={item} style={styles.listItem} wrap={false}>
          <Text style={styles.bullet}>•</Text>
          <Text style={serif ? styles.serif : {}}>{item}</Text>
        </View>
      ))}
    </View>
  );
}

function Section({
  heading,
  children,
}: {
  heading: string;
  children: ReactNode;
}) {
  return (
    <View style={styles.row}>
      <Text style={styles.heading}>{heading}</Text>
      <View style={[styles.mainToEnd, styles.divider]}>{children}</View>
    </View>
  );
}

function Dates({
  startDate,
  endDate,
}: {
  startDate: string;
  endDate?: string;
}) {
  const year = (date: string) => new Date(date).getFullYear();

  return (
    <Text>
      {year(startDate)} – {endDate ? year(endDate) : "Current"}
    </Text>
  );
}

function Entry({
  info,
  children,
  divider,
}: {
  info: ReactNode;
  children: ReactNode;
  divider: boolean;
}) {
  return (
    <View style={[styles.row, divider ? styles.divider : {}]} wrap={false}>
      <View style={styles.main}>
        <View style={styles.info}>{info}</View>
      </View>
      <View style={styles.sub}>{children}</View>
    </View>
  );
}

function Icon({ network }: { network: string }) {
  if (!isIconNetwork(network)) return null;

  const { viewBox, d } = iconPaths[network];

  return (
    <Svg viewBox={viewBox} width={ROOT} height={ROOT}>
      <Path d={d} fill={palette.ice} />
    </Svg>
  );
}

/** The CV image is an SVG data URI; draw its paths as vector shapes */
function Logo({ image }: { image: string }) {
  const svg = decodeURIComponent(image.replace(/^data:image\/svg\+xml,/, ""));
  const viewBox = /viewBox='([^']+)'/.exec(svg)?.[1];
  const paths = [...svg.matchAll(/<path fill='([^']+)' d='([^']+)'/g)];
  const size = ROOT * 3;

  if (!viewBox || paths.length === 0) return null;

  return (
    <Svg
      viewBox={viewBox}
      width={size}
      height={size}
      // the site's inline <img> leaves room below it for text descenders
      style={{ marginLeft: -ROOT * 0.33, marginBottom: ROOT * 0.2 }}
    >
      {paths.map(([, fill, d]) => (
        <Path key={d} d={d} fill={fill} />
      ))}
    </Svg>
  );
}

export interface CvDocumentProps {
  resume: CvResume;
  mask?: boolean;
}

export function CvDocument({
  resume: { basics, skills, work, education },
  mask = false,
}: CvDocumentProps) {
  const maskIf = (text: string) => (mask ? maskText(text) : text);
  const { address, city, postalCode } = basics.location;

  const technologies = [
    ...skills[0].keywords.slice(0, TECHNOLOGY_COUNT),
    "More…",
  ];
  const perColumn = Math.ceil(technologies.length / 3);

  return (
    <Document
      title={mask ? "CV" : `${basics.name} - CV`}
      author={mask ? undefined : basics.name}
      language="en-GB"
    >
      <Page size="A4" style={styles.page}>
        <View style={styles.sections}>
          <View style={styles.rows}>
            <View style={styles.row}>
              <View style={styles.start}>
                <Text style={styles.name}>{maskIf(basics.name)}</Text>
              </View>
              {!mask ? (
                <View style={styles.main}>
                  <Logo image={basics.image} />
                </View>
              ) : null}
            </View>

            <View style={styles.row}>
              <View style={styles.profiles}>
                {mask ? (
                  <Text>{maskText(basics.email)}</Text>
                ) : (
                  <Link src={`mailto:${basics.email}`} style={styles.link}>
                    {basics.email}
                  </Link>
                )}
                {basics.profiles.map(({ network, url, username }) => (
                  <View key={url} style={styles.profile}>
                    {mask ? (
                      <Text>{maskText(username)}</Text>
                    ) : (
                      <Link src={url} style={styles.link}>
                        {username}
                      </Link>
                    )}
                    <Icon network={network} />
                  </View>
                ))}
                <Text>{maskIf(basics.phone)}</Text>
              </View>

              <View style={styles.main}>
                {[address, city, postalCode]
                  .filter((line) => !!line)
                  .map((line) => (
                    <Text key={line}>{line}</Text>
                  ))}
              </View>

              <View style={styles.sub}>
                <Paragraphs text={basics.summary} indent mask={mask} />
              </View>
            </View>
          </View>

          <Section heading="Technologies">
            <View style={styles.technologies}>
              {Array.from({ length: 3 }, (_, column) => (
                <View key={column} style={styles.technologyColumn}>
                  <Bullets
                    items={technologies.slice(
                      column * perColumn,
                      (column + 1) * perColumn,
                    )}
                  />
                </View>
              ))}
            </View>
          </Section>

          <Section heading="Experience">
            {work.map(
              (
                {
                  startDate,
                  endDate,
                  position,
                  name,
                  url,
                  summary,
                  highlights = [],
                },
                index,
              ) => (
                <Entry
                  key={name}
                  divider={index > 0}
                  info={
                    <>
                      <Dates startDate={startDate} endDate={endDate} />
                      <Text>{position}</Text>
                      {url ? (
                        <Link src={url} style={styles.link}>
                          {name}
                        </Link>
                      ) : (
                        <Text>{name}</Text>
                      )}
                    </>
                  }
                >
                  <Paragraphs text={summary} />
                  {/* only the current role shows its full highlights */}
                  {index === 0 ? (
                    <View style={{ marginTop: RHYTHM }}>
                      <Bullets items={highlights} serif />
                    </View>
                  ) : null}
                </Entry>
              ),
            )}
          </Section>

          {education.map(
            ({ startDate, endDate, area, institution, studyType, summary }) => (
              <Section key={institution} heading="Education">
                <Entry
                  divider={false}
                  info={
                    <>
                      <Dates startDate={startDate} endDate={endDate} />
                      <Text>{studyType}</Text>
                      <Text>{area}</Text>
                      <Text>{institution}</Text>
                    </>
                  }
                >
                  <Paragraphs text={summary} />
                </Entry>
              </Section>
            ),
          )}
        </View>
      </Page>
    </Document>
  );
}
