
import type {
  AnalysisExportData,
  AnalysisRow,
  ResultActivity,
  ResultActivityType,
  PupilResultRecord,
  MarksSettingsData,
} from "./TeacherPortalTypes";

import {
  calculatePerformance,
} from "./MarksCalculator";


// =====================================
// REPORT FILTER
// =====================================

export type ReportFilter = {
  year: number;

  className: string;

  subjectName?: string;

  pupilId?: string;

  activityTypes: ResultActivityType[];
};

export function filterReportActivities(
  activities: ResultActivity[],

  filter: ReportFilter
): ResultActivity[] {

  return activities.filter(
    (activity) => {

      if (
        activity.year !== filter.year
      ) {
        return false;
      }

      if (
        activity.className !==
        filter.className
      ) {
        return false;
      }

      if (
        filter.subjectName &&
        activity.subjectName !==
          filter.subjectName
      ) {
        return false;
      }

      if (
        filter.pupilId &&
        !activity.pupilIds.includes(
          filter.pupilId
        )
      ) {
        return false;
      }

      return filter.activityTypes.includes(
        activity.activityType
      );
    }
  );
}


// =====================================
// PARENT REPORT DATA
// =====================================

export function prepareParentReport(
  activities: ResultActivity[],

  records: PupilResultRecord[],

  settings: MarksSettingsData,

  filter: ReportFilter
) {

  if (!filter.pupilId) {
    throw new Error(
      "Select a pupil."
    );
  }

  const selectedActivities =
    filterReportActivities(
      activities,
      filter
    );

  const overall =
    calculatePerformance(
      selectedActivities,
      records,
      settings,
      filter.pupilId
    );

  const breakdown =
    filter.activityTypes.map(
      (activityType) => {

        const typeActivities =
          selectedActivities.filter(
            (activity) =>
              activity.activityType ===
              activityType
          );

        return {
          activityType,

          ...calculatePerformance(
            typeActivities,
            records,
            settings,
            filter.pupilId
          ),
        };
      }
    );

  return {
    filter,

    overall,

    breakdown,

    display: {
      ...settings.display,
    },

    gradingSystemName:
      settings.name,

    generatedAt:
      new Date().toISOString(),
  };
}


// =====================================
// FILE NAME
// =====================================

export function safeFileName(
  value: string
): string {

  const cleaned = value
    .replace(
      /[<>:"/\\|?*\u0000-\u001f]/g,
      "-"
    )
    .replace(/\s+/g, "_")
    .replace(/[. ]+$/g, "")
    .trim()
    .slice(0, 150);

  return cleaned || "Report";
}

export function createReportFileName(
  reportName: string,

  year: number,

  className: string,

  subjectName?: string,

  pupilName?: string
): string {

  return safeFileName(
    [
      reportName,
      year,
      className,
      subjectName,
      pupilName,
    ]
      .filter(Boolean)
      .join("_")
  );
}


// =====================================
// BROWSER FILE DOWNLOAD
// =====================================

export function downloadReportFile(
  blob: Blob,

  fileName: string
): void {

  if (typeof window === "undefined") {
    throw new Error(
      "File download requires a browser."
    );
  }

  const url =
    URL.createObjectURL(blob);

  const link =
    document.createElement("a");

  link.href = url;

  link.download = fileName;

  document.body.appendChild(link);

  link.click();

  link.remove();

  window.setTimeout(
    () => URL.revokeObjectURL(url),
    1000
  );
}


// =====================================
// EXCEL ROW DATA
// =====================================

function analysisRowValues(
  row: AnalysisRow
) {

  return [
    row.code,

    row.activityType,

    row.learningStandard,

    row.totalAssigned,

    row.done,

    row.incomplete,

    row.pass,

    row.fail,

    row.average === null
      ? null
      : row.average / 100,
  ];
}


// =====================================
// EXPORT ANALYSIS TO EXCEL
// =====================================

export async function exportAnalysisExcel(
  data: AnalysisExportData
): Promise<void> {

  if (typeof window === "undefined") {
    throw new Error(
      "Excel export requires a browser."
    );
  }

  const ExcelJS =
    await import("exceljs");

  const workbook =
    new ExcelJS.Workbook();

  workbook.creator = "EDUVELS";

  workbook.created = new Date();

  const worksheet =
    workbook.addWorksheet(
      "Analysis",
      {
        pageSetup: {
          paperSize: 9,

          orientation: "landscape",

          fitToPage: true,

          fitToWidth: 1,

          fitToHeight: 0,

          horizontalCentered: true,
        },
      }
    );

  worksheet.columns = [
    { width: 18 },
    { width: 18 },
    { width: 55 },
    { width: 15 },
    { width: 12 },
    { width: 15 },
    { width: 12 },
    { width: 12 },
    { width: 15 },
  ];


// =====================================
// SCHOOL AND REPORT HEADING
// =====================================

  worksheet.mergeCells("A1:I1");

  worksheet.getCell("A1").value =
    data.schoolName;

  worksheet.getCell("A1").font = {
    name: "Arial",
    size: 16,
    bold: true,
    color: {
      argb: "FF30145E",
    },
  };

  worksheet.getCell("A1").alignment = {
    horizontal: "center",
    vertical: "middle",
    wrapText: true,
  };

  worksheet.getRow(1).height = 32;

  worksheet.mergeCells("A2:I2");

  worksheet.getCell("A2").value =
    "ANALYSIS OF PUPIL ACHIEVEMENT";

  worksheet.getCell("A2").font = {
    name: "Arial",
    size: 14,
    bold: true,
  };

  worksheet.getCell("A2").alignment = {
    horizontal: "center",
    vertical: "middle",
  };

  worksheet.getRow(2).height = 27;


// =====================================
// REPORT INFORMATION
// =====================================

  const details = [
    ["Teacher", data.teacherName],

    ["Academic Year", String(data.year)],

    ["Class", data.className],

    ["Subject", data.subjectName],

    ["Pupil", data.pupilName],
  ];

  details.forEach(
    ([label, value], index) => {

      const rowNumber =
        index + 4;

      worksheet.mergeCells(
        `A${rowNumber}:B${rowNumber}`
      );

      worksheet.mergeCells(
        `C${rowNumber}:I${rowNumber}`
      );

      worksheet.getCell(
        `A${rowNumber}`
      ).value = label;

      worksheet.getCell(
        `C${rowNumber}`
      ).value = value;

      worksheet.getCell(
        `A${rowNumber}`
      ).font = {
        name: "Arial",
        bold: true,
        size: 11,
      };

      worksheet.getCell(
        `C${rowNumber}`
      ).font = {
        name: "Arial",
        size: 11,
      };

      worksheet.getCell(
        `C${rowNumber}`
      ).alignment = {
        vertical: "middle",
        wrapText: true,
      };

      worksheet.getRow(
        rowNumber
      ).height = 25;
    }
  );


// =====================================
// TABLE HEADINGS
// =====================================

  const headerRowNumber = 10;

  const header =
    worksheet.getRow(
      headerRowNumber
    );

  header.values = [
    "Code",

    "Activity Type",

    "Learning Standard",

    "Total Assigned",

    "Done",

    "Incomplete",

    "Pass",

    "Fail",

    "Average",
  ];

  header.height = 32;

  header.eachCell((cell) => {

    cell.font = {
      name: "Arial",
      size: 11,
      bold: true,

      color: {
        argb: "FFFFFFFF",
      },
    };

    cell.fill = {
      type: "pattern",
      pattern: "solid",

      fgColor: {
        argb: "FF173B79",
      },
    };

    cell.alignment = {
      horizontal: "center",
      vertical: "middle",
      wrapText: true,
    };

    cell.border = {
      top: {
        style: "thin",
      },

      left: {
        style: "thin",
      },

      bottom: {
        style: "thin",
      },

      right: {
        style: "thin",
      },
    };
  });


// =====================================
// ACTIVITY ROWS
// =====================================

  data.rows.forEach(
    (activity, index) => {

      const row =
        worksheet.addRow(
          analysisRowValues(
            activity
          )
        );

      const lines =
        activity.learningStandard
          .split("\n")
          .reduce(
            (total, line) =>
              total +
              Math.max(
                1,
                Math.ceil(
                  line.length / 48
                )
              ),
            0
          );

      row.height = Math.min(
        409,
        Math.max(
          30,
          lines * 17 + 10
        )
      );

      for (
        let column = 1;
        column <= 9;
        column++
      ) {

        const cell =
          row.getCell(column);

        cell.font = {
          name: "Arial",
          size: 11,
        };

        cell.alignment = {
          horizontal:
            column === 3
              ? "left"
              : "center",

          vertical: "middle",

          wrapText: true,
        };

        cell.border = {
          top: {
            style: "thin",
            color: {
              argb: "FF94A3B8",
            },
          },

          left: {
            style: "thin",
            color: {
              argb: "FF94A3B8",
            },
          },

          bottom: {
            style: "thin",
            color: {
              argb: "FF94A3B8",
            },
          },

          right: {
            style: "thin",
            color: {
              argb: "FF94A3B8",
            },
          },
        };

        if (index % 2 === 1) {
          cell.fill = {
            type: "pattern",
            pattern: "solid",

            fgColor: {
              argb: "FFF8FAFC",
            },
          };
        }
      }

      row.getCell(7).font = {
        name: "Arial",
        size: 11,
        bold: true,
        color: {
          argb: "FF15803D",
        },
      };

      row.getCell(8).font = {
        name: "Arial",
        size: 11,
        bold: true,
        color: {
          argb: "FFB91C1C",
        },
      };

      row.getCell(9).numFmt =
        "0.00%";
    }
  );


// =====================================
// TOTAL ROW
// =====================================

  const totals = data.totals;

  const totalRow =
    worksheet.addRow([
      "TOTAL",

      "",

      "",

      totals.totalAssigned,

      totals.done,

      totals.incomplete,

      totals.pass,

      totals.fail,

      totals.average === null
        ? null
        : totals.average / 100,
    ]);

  totalRow.height = 30;

  worksheet.mergeCells(
    `A${totalRow.number}:C${totalRow.number}`
  );

  for (
    let column = 1;
    column <= 9;
    column++
  ) {

    const cell =
      totalRow.getCell(column);

    cell.font = {
      name: "Arial",
      size: 11,
      bold: true,

      color: {
        argb: "FFFFFFFF",
      },
    };

    cell.fill = {
      type: "pattern",
      pattern: "solid",

      fgColor: {
        argb: "FF4C1D95",
      },
    };

    cell.alignment = {
      horizontal: "center",
      vertical: "middle",
    };

    cell.border = {
      top: {
        style: "thin",
      },

      left: {
        style: "thin",
      },

      bottom: {
        style: "thin",
      },

      right: {
        style: "thin",
      },
    };
  }

  totalRow.getCell(9).numFmt =
    "0.00%";


// =====================================
// EXCEL PRINT SETTINGS
// =====================================

  worksheet.views = [
    {
      state: "frozen",
      ySplit: headerRowNumber,
    },
  ];

  worksheet.pageSetup.printArea =
    `A1:I${totalRow.number}`;

  worksheet.pageSetup.printTitlesRow =
    "10:10";

  worksheet.pageSetup.margins = {
    left: 0.3,
    right: 0.3,
    top: 0.4,
    bottom: 0.4,
    header: 0.2,
    footer: 0.2,
  };


// =====================================
// DOWNLOAD XLSX
// =====================================

  const buffer =
    await workbook.xlsx.writeBuffer();

  const bytes =
    new Uint8Array(buffer);

  const blob = new Blob(
    [bytes],
    {
      type:
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    }
  );

  const fileName =
    createReportFileName(
      "Pupil_Achievement_Analysis",
      data.year,
      data.className,
      data.subjectName,
      data.pupilName
    );

  downloadReportFile(
    blob,
    `${fileName}.xlsx`
  );
}


// =====================================
// PRINT / SAVE AS PDF
// =====================================

export function printReport(): void {

  if (typeof window === "undefined") {
    throw new Error(
      "Printing requires a browser."
    );
  }

  window.print();
}
