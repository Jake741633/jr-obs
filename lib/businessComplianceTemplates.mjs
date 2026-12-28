const templates = {
  "defs": {
    "rams": {
      "title": "Risk assessments & method statements",
      "sing": "RAMS",
      "code": "RAMS-001",
      "desc": "Create one site-specific RAMS per project. Verify every control and actual risk rating before use.",
      "cols": [
        [
          "title",
          "Assessment"
        ],
        [
          "job",
          "Job"
        ],
        [
          "date",
          "Assessment date"
        ],
        [
          "owner",
          "Assessor"
        ],
        [
          "status",
          "Status"
        ]
      ],
      "fields": [
        {
          "key": "title",
          "label": "Assessment / project name",
          "type": "text",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "job",
          "label": "Linked job",
          "type": "job",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "site",
          "label": "Site / job reference",
          "type": "text",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "customer",
          "label": "Client / contractor",
          "type": "text",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "date",
          "label": "Assessment date",
          "type": "date",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "owner",
          "label": "Assessor / operative",
          "type": "text",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "workDates",
          "label": "Work dates",
          "type": "text",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "others",
          "label": "Other trades / occupants",
          "type": "text",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "scope",
          "label": "Scope / exclusions",
          "type": "textarea",
          "options": null,
          "wide": true,
          "help": ""
        },
        {
          "key": "status",
          "label": "Status",
          "type": "select",
          "options": [
            "Draft",
            "Under review",
            "Reviewed / briefed",
            "Superseded"
          ],
          "wide": false,
          "help": ""
        },
        {
          "key": "extra",
          "label": "Site-specific hazards / extra control measures",
          "type": "textarea",
          "options": null,
          "wide": true,
          "help": ""
        },
        {
          "key": "method",
          "label": "Method statement",
          "type": "textarea",
          "options": null,
          "wide": true,
          "help": "Starts with the original RAMS template; amend and verify for this job."
        },
        {
          "key": "ppe",
          "label": "PPE and tools",
          "type": "textarea",
          "options": null,
          "wide": true,
          "help": ""
        },
        {
          "key": "emergency",
          "label": "Emergency / stop-work conditions",
          "type": "textarea",
          "options": null,
          "wide": true,
          "help": ""
        },
        {
          "key": "siteConsiderations",
          "label": "Project-specific considerations",
          "type": "textarea",
          "options": null,
          "wide": true,
          "help": ""
        },
        {
          "key": "agreedBy",
          "label": "Site variation / change agreed by",
          "type": "text",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "agreedDate",
          "label": "Date agreed",
          "type": "date",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "briefed",
          "label": "Operatives briefed",
          "type": "text",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "briefedDate",
          "label": "Briefing date",
          "type": "date",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "notes",
          "label": "Additional notes / action required",
          "type": "textarea",
          "options": null,
          "wide": true,
          "help": ""
        }
      ],
      "checklist": "ramsChecks",
      "checkTitle": "Pre-start review",
      "risks": true
    },
    "isolation": {
      "title": "Safe isolation records",
      "sing": "isolation record",
      "code": "ELEC-001",
      "desc": "Keep an optional job record alongside your safe isolation procedure. Record only verified actions.",
      "cols": [
        [
          "title",
          "Site / circuit"
        ],
        [
          "job",
          "Job"
        ],
        [
          "when",
          "Date / time"
        ],
        [
          "owner",
          "Operative"
        ],
        [
          "status",
          "Status"
        ]
      ],
      "fields": [
        {
          "key": "title",
          "label": "Site / circuit",
          "type": "text",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "job",
          "label": "Linked job",
          "type": "job",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "isolationPoint",
          "label": "Isolation point",
          "type": "text",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "when",
          "label": "Date / time",
          "type": "datetime-local",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "owner",
          "label": "Operative",
          "type": "text",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "status",
          "label": "Status",
          "type": "select",
          "options": [
            "Draft",
            "In progress",
            "Completed"
          ],
          "wide": false,
          "help": ""
        },
        {
          "key": "alternative",
          "label": "Alternative sources checked",
          "type": "select",
          "options": [
            "Yes",
            "No",
            "N/A"
          ],
          "wide": false,
          "help": ""
        },
        {
          "key": "lock",
          "label": "Lock-off applied",
          "type": "select",
          "options": [
            "Yes",
            "No",
            "N/A"
          ],
          "wide": false,
          "help": ""
        },
        {
          "key": "prove",
          "label": "Prove dead and re-prove",
          "type": "select",
          "options": [
            "Completed",
            "Not completed"
          ],
          "wide": false,
          "help": ""
        },
        {
          "key": "notes",
          "label": "Notes / alternative sources / handback",
          "type": "textarea",
          "options": null,
          "wide": true,
          "help": ""
        }
      ]
    },
    "completion": {
      "title": "Installation completion",
      "sing": "completion checklist",
      "code": "QA-001",
      "desc": "Build each job’s internal completion evidence. This is not an official BS 7671 certificate.",
      "cols": [
        [
          "title",
          "Project / address"
        ],
        [
          "job",
          "Job"
        ],
        [
          "stage",
          "Work stage"
        ],
        [
          "date",
          "Date"
        ],
        [
          "status",
          "Status"
        ]
      ],
      "fields": [
        {
          "key": "title",
          "label": "Project address / name",
          "type": "text",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "job",
          "label": "Linked job",
          "type": "job",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "stage",
          "label": "Work stage",
          "type": "select",
          "options": [
            "First fix",
            "Second fix",
            "Completed / certified"
          ],
          "wide": false,
          "help": ""
        },
        {
          "key": "date",
          "label": "Date",
          "type": "date",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "status",
          "label": "Status",
          "type": "select",
          "options": [
            "Draft",
            "In progress",
            "Completed"
          ],
          "wide": false,
          "help": ""
        },
        {
          "key": "certificate",
          "label": "Installation / test certificate reference",
          "type": "text",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "outstanding",
          "label": "Outstanding actions",
          "type": "textarea",
          "options": null,
          "wide": true,
          "help": ""
        },
        {
          "key": "owner",
          "label": "Person verifying",
          "type": "text",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "notes",
          "label": "Notes / evidence reference",
          "type": "textarea",
          "options": null,
          "wide": true,
          "help": ""
        }
      ],
      "checklist": "completionChecks",
      "checkTitle": "Installation completion checks",
      "evidence": true
    },
    "complaints": {
      "title": "Complaints register",
      "sing": "complaint",
      "code": "COMP-002 / COMP-003",
      "desc": "Record every complaint, including informally resolved concerns; close only after the customer has received the outcome.",
      "cols": [
        [
          "ref",
          "Ref."
        ],
        [
          "date",
          "Received"
        ],
        [
          "customer",
          "Customer"
        ],
        [
          "priority",
          "Priority"
        ],
        [
          "status",
          "Status"
        ],
        [
          "closed",
          "Closed date"
        ]
      ],
      "fields": [
        {
          "key": "ref",
          "label": "Complaint reference",
          "type": "text",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "date",
          "label": "Date received",
          "type": "date",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "customer",
          "label": "Customer name",
          "type": "text",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "job",
          "label": "Linked job",
          "type": "job",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "contactMethod",
          "label": "Preferred contact method",
          "type": "text",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "contact",
          "label": "Telephone / email",
          "type": "text",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "address",
          "label": "Installation address / job reference",
          "type": "textarea",
          "options": null,
          "wide": true,
          "help": ""
        },
        {
          "key": "installation",
          "label": "Installation date (if known)",
          "type": "date",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "issueDate",
          "label": "Date issue identified",
          "type": "date",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "issue",
          "label": "Complaint details / concerns",
          "type": "textarea",
          "options": null,
          "wide": true,
          "help": ""
        },
        {
          "key": "outcome",
          "label": "Preferred outcome / action requested",
          "type": "textarea",
          "options": null,
          "wide": true,
          "help": ""
        },
        {
          "key": "evidence",
          "label": "Evidence references (photos, quote, invoice, certificates, correspondence)",
          "type": "textarea",
          "options": null,
          "wide": true,
          "help": ""
        },
        {
          "key": "ack",
          "label": "Acknowledged on",
          "type": "date",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "owner",
          "label": "Action owner",
          "type": "text",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "priority",
          "label": "Priority",
          "type": "select",
          "options": [
            "Routine",
            "Urgent safety"
          ],
          "wide": false,
          "help": ""
        },
        {
          "key": "status",
          "label": "Status",
          "type": "select",
          "options": [
            "Open",
            "Investigating",
            "Action agreed",
            "Closed"
          ],
          "wide": false,
          "help": ""
        },
        {
          "key": "findings",
          "label": "Investigation findings / actions",
          "type": "textarea",
          "options": null,
          "wide": true,
          "help": ""
        },
        {
          "key": "response",
          "label": "Response sent",
          "type": "date",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "remedial",
          "label": "Remedial visit / action",
          "type": "text",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "closed",
          "label": "Closed on",
          "type": "date",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "informed",
          "label": "Customer informed of outcome?",
          "type": "select",
          "options": [
            "Yes",
            "No",
            "N/A"
          ],
          "wide": false,
          "help": ""
        },
        {
          "key": "further",
          "label": "Further action required?",
          "type": "select",
          "options": [
            "Yes",
            "No",
            "N/A"
          ],
          "wide": false,
          "help": ""
        },
        {
          "key": "completedBy",
          "label": "Completed by",
          "type": "text",
          "options": null,
          "wide": false,
          "help": ""
        }
      ]
    },
    "complaintReviews": {
      "title": "Complaints reviews",
      "sing": "complaints review",
      "code": "COMP-003",
      "desc": "Document periodic complaint totals, outstanding matters, common issues and prevention measures.",
      "cols": [
        [
          "title",
          "Review period"
        ],
        [
          "date",
          "Review date"
        ],
        [
          "owner",
          "Reviewed by"
        ],
        [
          "status",
          "Status"
        ]
      ],
      "fields": [
        {
          "key": "title",
          "label": "Review period",
          "type": "text",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "date",
          "label": "Review date",
          "type": "date",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "owner",
          "label": "Reviewed by",
          "type": "text",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "received",
          "label": "Number received",
          "type": "number",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "resolved",
          "label": "Number resolved",
          "type": "number",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "outstanding",
          "label": "Number outstanding",
          "type": "number",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "status",
          "label": "Status",
          "type": "select",
          "options": [
            "Draft",
            "In progress",
            "Completed"
          ],
          "wide": false,
          "help": ""
        },
        {
          "key": "notes",
          "label": "Common issues / prevention measures / follow-up",
          "type": "textarea",
          "options": null,
          "wide": true,
          "help": ""
        }
      ]
    },
    "incidents": {
      "title": "Accidents & near misses",
      "sing": "incident",
      "code": "HS-002",
      "desc": "Record incidents promptly and assess reporting duties. Escalate serious events immediately.",
      "cols": [
        [
          "ref",
          "Record no."
        ],
        [
          "when",
          "Date/time"
        ],
        [
          "title",
          "Location"
        ],
        [
          "type",
          "Type"
        ],
        [
          "status",
          "Status"
        ]
      ],
      "fields": [
        {
          "key": "ref",
          "label": "Record number",
          "type": "text",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "when",
          "label": "Date / time of event",
          "type": "datetime-local",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "title",
          "label": "Location",
          "type": "text",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "job",
          "label": "Linked job",
          "type": "job",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "type",
          "label": "Type",
          "type": "select",
          "options": [
            "Accident",
            "Dangerous occurrence",
            "Electric shock",
            "Equipment failure",
            "Near miss",
            "Other"
          ],
          "wide": false,
          "help": ""
        },
        {
          "key": "owner",
          "label": "Reported by",
          "type": "text",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "people",
          "label": "People affected / witnesses",
          "type": "textarea",
          "options": null,
          "wide": true,
          "help": ""
        },
        {
          "key": "emergency",
          "label": "Emergency assistance required?",
          "type": "select",
          "options": [
            "Yes",
            "No",
            "N/A"
          ],
          "wide": false,
          "help": ""
        },
        {
          "key": "happened",
          "label": "What happened?",
          "type": "textarea",
          "options": null,
          "wide": true,
          "help": ""
        },
        {
          "key": "immediate",
          "label": "Immediate action / first aid / isolation",
          "type": "textarea",
          "options": null,
          "wide": true,
          "help": ""
        },
        {
          "key": "cause",
          "label": "Root cause / contributing factors",
          "type": "textarea",
          "options": null,
          "wide": true,
          "help": ""
        },
        {
          "key": "action",
          "label": "Corrective action",
          "type": "textarea",
          "options": null,
          "wide": true,
          "help": ""
        },
        {
          "key": "actionOwner",
          "label": "Action owner",
          "type": "text",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "due",
          "label": "Action due date",
          "type": "date",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "riddor",
          "label": "RIDDOR applicability checked?",
          "type": "select",
          "options": [
            "Yes",
            "Not yet"
          ],
          "wide": false,
          "help": ""
        },
        {
          "key": "riddorRef",
          "label": "Report reference / date if reportable",
          "type": "text",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "status",
          "label": "Status",
          "type": "select",
          "options": [
            "Open",
            "Investigating",
            "Action required",
            "Closed"
          ],
          "wide": false,
          "help": ""
        },
        {
          "key": "closedBy",
          "label": "Closed by",
          "type": "text",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "closed",
          "label": "Closed date",
          "type": "date",
          "options": null,
          "wide": false,
          "help": ""
        }
      ]
    },
    "cpd": {
      "title": "CPD register",
      "sing": "CPD entry",
      "code": "CPD-001",
      "desc": "Record actual learning, duration, practical application and supporting evidence.",
      "cols": [
        [
          "date",
          "Actual date"
        ],
        [
          "person",
          "Name / role"
        ],
        [
          "title",
          "Learning activity"
        ],
        [
          "duration",
          "Duration"
        ],
        [
          "evidence",
          "Evidence ref."
        ]
      ],
      "fields": [
        {
          "key": "date",
          "label": "Actual date",
          "type": "date",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "person",
          "label": "Name / role",
          "type": "text",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "title",
          "label": "Training / learning activity",
          "type": "text",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "duration",
          "label": "Duration",
          "type": "text",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "outcome",
          "label": "Learning outcome / application",
          "type": "textarea",
          "options": null,
          "wide": true,
          "help": ""
        },
        {
          "key": "evidence",
          "label": "Evidence reference",
          "type": "text",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "reviewer",
          "label": "Reviewed by",
          "type": "text",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "reviewDate",
          "label": "Review date",
          "type": "date",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "notes",
          "label": "Additional notes",
          "type": "textarea",
          "options": null,
          "wide": true,
          "help": ""
        }
      ]
    },
    "instrumentChecks": {
      "title": "Instrument functional checks",
      "sing": "instrument check",
      "code": "TEST-001",
      "desc": "Record actual accuracy, known-reference and function checks as applicable.",
      "cols": [
        [
          "date",
          "Date"
        ],
        [
          "instrument",
          "Instrument"
        ],
        [
          "title",
          "Check / reference"
        ],
        [
          "status",
          "Result"
        ],
        [
          "owner",
          "Checked by"
        ]
      ],
      "fields": [
        {
          "key": "date",
          "label": "Check date",
          "type": "date",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "instrument",
          "label": "Instrument name / serial number (from Test Equipment)",
          "type": "text",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "title",
          "label": "Check / reference",
          "type": "text",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "status",
          "label": "Result",
          "type": "select",
          "options": [
            "Not recorded",
            "Pass",
            "Fail",
            "Further action"
          ],
          "wide": false,
          "help": ""
        },
        {
          "key": "result",
          "label": "Functional check / reference result",
          "type": "textarea",
          "options": null,
          "wide": true,
          "help": ""
        },
        {
          "key": "owner",
          "label": "Checked by",
          "type": "text",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "notes",
          "label": "Action / evidence reference",
          "type": "textarea",
          "options": null,
          "wide": true,
          "help": ""
        }
      ]
    },
    "competence": {
      "title": "Training & competence",
      "sing": "competence record",
      "code": "HR-001",
      "desc": "Record qualifications, evidence, and verified scope of work for each operative or subcontractor.",
      "cols": [
        [
          "person",
          "Person / role"
        ],
        [
          "title",
          "Qualification / competence"
        ],
        [
          "cert",
          "Certificate no."
        ],
        [
          "date",
          "Date"
        ],
        [
          "status",
          "Evidence status"
        ]
      ],
      "fields": [
        {
          "key": "person",
          "label": "Person / role",
          "type": "text",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "title",
          "label": "Qualification or competence",
          "type": "text",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "cert",
          "label": "Certificate number",
          "type": "text",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "date",
          "label": "Certificate date",
          "type": "date",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "status",
          "label": "Evidence status",
          "type": "select",
          "options": [
            "Unverified",
            "Evidence checked",
            "Further verification required"
          ],
          "wide": false,
          "help": ""
        },
        {
          "key": "scope",
          "label": "Verified competence / limitations",
          "type": "textarea",
          "options": null,
          "wide": true,
          "help": ""
        },
        {
          "key": "evidence",
          "label": "Evidence held / notes",
          "type": "textarea",
          "options": null,
          "wide": true,
          "help": ""
        },
        {
          "key": "supervision",
          "label": "Supervision arrangements / subcontractor insurance and briefing checks",
          "type": "textarea",
          "options": null,
          "wide": true,
          "help": ""
        },
        {
          "key": "reviewer",
          "label": "Reviewed by",
          "type": "text",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "reviewDate",
          "label": "Review date",
          "type": "date",
          "options": null,
          "wide": false,
          "help": ""
        }
      ]
    },
    "reviews": {
      "title": "Business compliance review",
      "sing": "business review",
      "code": "INDEX-001",
      "desc": "Maintain policies, qualifications, insurance and business records. Complete only as evidence is verified.",
      "cols": [
        [
          "title",
          "Review"
        ],
        [
          "date",
          "Review date"
        ],
        [
          "owner",
          "Reviewed by"
        ],
        [
          "next",
          "Next review"
        ],
        [
          "status",
          "Status"
        ]
      ],
      "fields": [
        {
          "key": "title",
          "label": "Review name",
          "type": "text",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "date",
          "label": "Review date",
          "type": "date",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "owner",
          "label": "Reviewed by",
          "type": "text",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "next",
          "label": "Next planned review",
          "type": "date",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "status",
          "label": "Status",
          "type": "select",
          "options": [
            "Draft",
            "In progress",
            "Completed"
          ],
          "wide": false,
          "help": ""
        },
        {
          "key": "notes",
          "label": "Findings and actions",
          "type": "textarea",
          "options": null,
          "wide": true,
          "help": ""
        },
        {
          "key": "evidence",
          "label": "Evidence references",
          "type": "textarea",
          "options": null,
          "wide": true,
          "help": ""
        }
      ],
      "checklist": "reviewChecks",
      "checkTitle": "Compliance records to verify"
    },
    "policies": {
      "title": "Policies & procedures",
      "sing": "policy",
      "code": "Controlled documents",
      "desc": "Edit the original policy wording, record your adoption and review dates, and retain the source versions.",
      "cols": [
        [
          "code",
          "Reference"
        ],
        [
          "title",
          "Policy"
        ],
        [
          "version",
          "Version"
        ],
        [
          "adopted",
          "Adoption date"
        ],
        [
          "next",
          "Next review"
        ],
        [
          "status",
          "Status"
        ]
      ],
      "fields": [
        {
          "key": "title",
          "label": "Policy title",
          "type": "text",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "code",
          "label": "Document reference",
          "type": "text",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "version",
          "label": "Version",
          "type": "text",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "status",
          "label": "Status",
          "type": "select",
          "options": [
            "Draft / not adopted",
            "Adopted",
            "Under review",
            "Superseded"
          ],
          "wide": false,
          "help": ""
        },
        {
          "key": "owner",
          "label": "Responsible person",
          "type": "text",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "adopted",
          "label": "Date adopted",
          "type": "date",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "reviewed",
          "label": "Last reviewed",
          "type": "date",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "next",
          "label": "Next review date",
          "type": "date",
          "options": null,
          "wide": false,
          "help": ""
        },
        {
          "key": "body",
          "label": "Editable policy text",
          "type": "textarea",
          "options": null,
          "wide": true,
          "help": "Review all wording before adoption."
        },
        {
          "key": "notes",
          "label": "Review notes / changes",
          "type": "textarea",
          "options": null,
          "wide": true,
          "help": ""
        }
      ]
    },
    "insurance": {
      "title": "Insurance, registration & renewals",
      "sing": "renewal record",
      "code": "REG-001",
      "desc": "Track actual cover, scope and renewal deadlines. Attach the current document and verify any applicable conditions.",
      "fields": [
        {
          "key": "title",
          "label": "Policy / registration / document",
          "type": "text"
        },
        {
          "key": "provider",
          "label": "Provider / issuing body",
          "type": "text"
        },
        {
          "key": "ref",
          "label": "Reference / policy number",
          "type": "text"
        },
        {
          "key": "date",
          "label": "Effective date",
          "type": "date"
        },
        {
          "key": "next",
          "label": "Renewal / expiry date",
          "type": "date"
        },
        {
          "key": "scope",
          "label": "Scope / limits / conditions",
          "type": "textarea"
        },
        {
          "key": "owner",
          "label": "Responsible person",
          "type": "text"
        },
        {
          "key": "status",
          "label": "Evidence status",
          "type": "select",
          "options": [
            "Unverified",
            "Evidence checked",
            "Action required",
            "Expired / withdrawn"
          ]
        },
        {
          "key": "notes",
          "label": "Evidence references / actions",
          "type": "textarea"
        }
      ]
    },
    "assessments": {
      "title": "Scheme assessment readiness",
      "sing": "assessment review",
      "code": "ASSESS-001",
      "desc": "Personal preparation checklist; confirm the actual requirements and assessment scope with your scheme provider. This does not indicate registration or approval.",
      "checklist": "assessmentChecks",
      "checkTitle": "Readiness evidence",
      "fields": [
        {
          "key": "title",
          "label": "Assessment / review title",
          "type": "text"
        },
        {
          "key": "date",
          "label": "Preparation review date",
          "type": "date"
        },
        {
          "key": "appointment",
          "label": "Assessment appointment",
          "type": "date"
        },
        {
          "key": "owner",
          "label": "Responsible person",
          "type": "text"
        },
        {
          "key": "job",
          "label": "Linked demonstration job",
          "type": "job"
        },
        {
          "key": "scope",
          "label": "Scheme / assessment scope",
          "type": "text"
        },
        {
          "key": "next",
          "label": "Next action due",
          "type": "date"
        },
        {
          "key": "notes",
          "label": "Outstanding actions / assessor instructions",
          "type": "textarea"
        },
        {
          "key": "evidence",
          "label": "Evidence references",
          "type": "textarea"
        }
      ]
    }
  },
  "policyTemplates": [
    {
      "id": "policy-hs",
      "title": "Health & safety policy",
      "code": "HSP-001",
      "body": "1. Statement of intent\n\nThe business is committed to preventing injury and work-related ill health, protecting clients and the public, and carrying out electrical work safely and competently. We will identify significant hazards before work starts, choose suitable controls, provide and maintain safe equipment, communicate with those affected, and stop work where conditions cannot be made safe.\n\nAll work will be planned and completed in accordance with applicable health and safety legislation, including the Health and Safety at Work etc. Act 1974, the Electricity at Work Regulations 1989 and relevant HSE guidance. Electrical installation and inspection work will follow the applicable edition of BS 7671 and other relevant requirements.\n\n2. Responsibilities\n\nOwner / responsible person — [Responsible person]: overall responsibility for assessing risks; selecting safe methods; competence, training and supervision; equipment, PPE and instrument checks; incident management; and review of this policy. Any employees, labour-only workers or subcontractors must follow the agreed safe system, report hazards or incidents promptly, and stop unsafe work.\n\n3. Practical arrangements\n\nBefore starting: check the scope and site, access arrangements, welfare, emergency contacts, work by other trades, hidden services and any asbestos information relevant to intrusive works; complete site-specific RAMS.\n\nElectrical safety: work dead wherever possible. Identify all supplies, isolate, lock off, prove dead using a suitable voltage indicator and proving method, and control any re-energisation. Live work only where legally justified, separately assessed and authorised.\n\nTools, access and PPE: inspect and maintain tools, leads, access equipment and test instruments; use suitable PPE/RPE and dust extraction. Do not use defective equipment.\n\nPeople and premises: protect householders, staff and other trades with barriers, signage, tidy working areas and coordination of shutdowns. Use suitable lifting and work-at-height controls.\n\nIncidents / emergencies: make the area safe, obtain first aid or call 999 where necessary, record incidents/near misses, and report under RIDDOR when the legal criteria are met. Keep access to the site first-aid and emergency arrangements.\n\nReview and communication: explain relevant controls to anyone assisting; review this policy annually and when activities, staff, equipment, law or incidents change.\n\nI confirm that this is the health and safety policy adopted by The business.\n\nPolicy applies to the business’s own work. A principal contractor or client may require additional site rules, inductions, permits, Construction Phase Plan coordination and project-specific RAMS.",
      "version": "1.1"
    },
    {
      "id": "policy-comp",
      "title": "Customer complaints procedure",
      "code": "COMP-001",
      "body": "The business aims to resolve concerns about workmanship, installation safety, certificates and service promptly, fairly and professionally. Customers can raise concerns by telephone, email or in writing; a written summary is preferred for accurate records.\n\nHow a complaint is handled\n\n1.   Record the date, contact details, job reference, concerns, evidence and outcome requested in the customer complaints form and complaints register.\n\n2.   Acknowledge receipt, normally within 2 working days. Where there may be immediate danger, prioritise making the installation safe without waiting for the standard process.\n\n3.   Review quotation/scope, photographs, test certificates, correspondence and relevant standards. Arrange inspection by a competent person where needed; document any findings and proposed action.\n\n4.   Aim to give a substantive written response within 10 working days. Where more time is reasonably needed, explain why and provide a further update date.\n\n5.   Agree any appropriate remedial action or reasoned response, keep a record of the work, re-test where required, and confirm the complaint’s closure in writing.\n\n6.   If the matter remains unresolved, explain appropriate independent escalation options, including any applicable complaints procedure of the business’s registration body or relevant dispute resolution service.\n\nComplaint records are kept securely with access limited to those dealing with the matter. Contractual, financial or compensation disputes may require a different resolution route from technical workmanship concerns.\n\nContact for complaints\n\nThe business  |  [Business telephone]  |  [Business email]\n\nInternal response times above are The business service targets, not statutory deadlines or external service commitments.",
      "version": "1.1"
    },
    {
      "id": "policy-isol",
      "title": "Safe isolation procedure",
      "code": "ELEC-001",
      "body": "This is the default safe system for work on or near LV electrical installations. Electrical work should normally be carried out dead. Any exception must meet legal requirements and have a separate safe system of work.\n\n1.   Identify the correct equipment and circuit, using drawings and testing where needed. Consider all supply and alternative/backfeed sources (e.g. generation, battery/inverter or interconnected circuits).\n\n2.   Inform affected persons and agree a shutdown. Verify that the chosen point of isolation is suitable, accessible and actually controls the circuit.\n\n3.   Isolate using the appropriate device. Lock it in the OFF position with a personal lock-off arrangement; attach warning notice and retain control of the key.\n\n4.   Use an approved suitable two-pole voltage indicator and appropriate proving device or known live source to confirm the indicator works immediately before testing.\n\n5.   Prove dead at the point of work between the relevant conductors (e.g. L-N, L-E, N-E where appropriate), taking account of the circuit and any stored energy.\n\n6.   Prove the voltage indicator again immediately afterwards. If the result is uncertain, do not begin work and investigate.\n\n7.   Keep the installation secured while working. Do not rely solely on labelling, an RCD, a software switch or someone else’s assurance.\n\n8.   Before restoring supply: inspect completed work, refit covers, remove tools, warn and remove people from danger, remove personal lock-off only under an agreed safe handback, then carry out required checks.\n\nReference: HSE HSG85, Electricity at work: safe working practices. This procedure is a working instruction, not a substitute for competence, the Electricity at Work Regulations or equipment-specific procedures.",
      "version": "1.1"
    },
    {
      "id": "policy-rams",
      "title": "Electrical RAMS — method & controls",
      "code": "RAMS-001",
      "body": "Brief client / principal contractor; agree the work boundary, affected services, access, protection of other people, waste route, emergency plan and safe shutdown windows.\n\nCarry out a site walk-through and identify construction fabric, existing circuits, service routes, access constraints, dust/noise, other trades and any asbestos information. Stop for unidentified high-risk materials.\n\nConfirm the electrical design: supply capacity, earthing and bonding, cable routes and protection, protective devices, RCD/SPD requirements, appropriate IP ratings and special-location requirements as applicable.\n\nMake the relevant installation dead: identify every source, isolate, lock off, attach warning and prove dead at the work point using suitable instruments and a proving method.\n\nInstall containment, cable supports and wiring using suitable tools and mechanical protection. Protect finished surfaces, isolate the work zone and use dust controls. Check SWA glands, earth continuity and enclosures where relevant.\n\nFit, terminate and label equipment to manufacturer instructions and the approved design; check torque requirements where specified and use suitably rated accessories and protective devices.\n\nVisually inspect and complete dead tests before any controlled energisation. Carry out necessary live tests by a competent person with exclusion and guarding arrangements.\n\nRectify defects and re-test. Complete the correct Electrical Installation Certificate or Minor Electrical Installation Works Certificate, with schedules/results as applicable; do not certify incomplete or unverified work.\n\nRestore supplies and leave installation safe; brief customer on isolation, protective devices and limitations; hand over appropriate instructions/certification. Arrange Building Regulations notification where applicable and lawfully permitted.\n\nRequired PPE and tools (adjust to task)\n\nSafety footwear, suitable workwear and eye protection; task-appropriate gloves/hearing protection/RPE; suitable access equipment; insulated hand tools and service detector as applicable; approved lock-off kit, voltage indicator/proving method and calibrated / verified test instruments.\n\nEmergency / stop-work conditions\n\nStop and make safe for unidentified live conductors, unsafe access, suspected asbestos, uncontrolled dust, water ingress, damaged equipment, missing isolation, inadequate supervision or work outside competence. Report to the responsible person/client and revise RAMS before restarting.\n\nProject-specific considerations (verify on site)\n\nConfirm the intended use, existing services and wiring, design requirements, inspection access, special locations, other trades and any building work that affects the installation. Record applicable controls and variations for each project.",
      "version": "1.1"
    },
    {
      "id": "policy-review",
      "title": "Business compliance and document review",
      "code": "INDEX-001",
      "body": "Maintain this working file throughout the life of the business. Review policies, renew time-limited records and keep evidence current as work is completed. Tick or update only when verified.\n\nReview arrangements\n\n• Review policies regularly and whenever work activities, personnel, equipment, law or risks change.\n\n• Record checks, training, incidents and complaints as they occur; never backdate records or invent evidence.\n\n• Check the lawful certification and notification route for applicable work and retain relevant documents.\n\nReference documents and guidance\n\nIET — BS 7671 Wiring Regulations: https://electrical.theiet.org/bs-7671-18th-edition-wiring-regulations/\n\nHSE — Electrical safety: https://www.hse.gov.uk/electricity/\n\nHSE — Risk assessment: https://www.hse.gov.uk/simple-health-safety/risk/\n\nHSE — Writing a policy: https://www.hse.gov.uk/simple-health-safety/policy/how-to-write-your-policy.htm\n\nHSE — Safe electrical work: https://www.hse.gov.uk/pubns/books/hsg85.htm\n\nHSE — Construction dust: https://www.hse.gov.uk/construction/healthrisks/hazardous-substances/chasing-concrete-and-raking-mortar.htm\n\nThese are internal business templates requiring review and adoption. They do not replace statutory duties, official electrical certificates, or project-specific competent risk assessment.",
      "version": "1.1"
    },
    {
      "id": "policy-training",
      "title": "Competence and supervision arrangements",
      "code": "HR-001",
      "body": "For the owner and any electricians, apprentices, subcontractors or assistants. Verify original certificates, dates and the specific scope each person can undertake without supervision.\n\nCompetence / supervision arrangements\n\nWork allocated only within verified competence; inexperienced operatives supervised appropriately. Subcontractor qualifications, insurance and task-specific briefing are checked before use.",
      "version": "1.1"
    }
  ],
  "hazards": [
    {
      "hazard": "Electric shock / arc flash",
      "who": "Operative, others",
      "example": "H → L",
      "controls": "Identify sources and circuits; isolate, lock off, prove dead with suitable tester/proving method. No unplanned live work.",
      "initial": "",
      "residual": "",
      "verified": ""
    },
    {
      "hazard": "Testing / re-energisation",
      "who": "Operative, occupants",
      "example": "H → M",
      "controls": "Complete dead tests first; keep covers/guards in place, exclude others, warn occupants, control live tests and restore only when safe.",
      "initial": "",
      "residual": "",
      "verified": ""
    },
    {
      "hazard": "Drilling / hidden services",
      "who": "Operative, occupants",
      "example": "H → L",
      "controls": "Review plans, inspect both sides and use suitable service-detection methods; stop if route is uncertain.",
      "initial": "",
      "residual": "",
      "verified": ""
    },
    {
      "hazard": "Dust / hazardous materials",
      "who": "Operative, others",
      "example": "H → M",
      "controls": "Check asbestos risk before disturbing fabric. For silica/wood dust use task-appropriate extraction, ventilation and correctly selected RPE; stop if suspected ACMs found.",
      "initial": "",
      "residual": "",
      "verified": ""
    },
    {
      "hazard": "Steps / access / ceiling work",
      "who": "Operative",
      "example": "M → L",
      "controls": "Use suitable inspected access equipment on firm level ground; avoid overreach; select a safer platform for extended or higher-risk tasks.",
      "initial": "",
      "residual": "",
      "verified": ""
    },
    {
      "hazard": "Power tools / sharp edges",
      "who": "Operative, others",
      "example": "M → L",
      "controls": "Check guards, bits and leads; suitable eye/hand protection; secure workpieces and deburr trunking, metalwork and SWA glands.",
      "initial": "",
      "residual": "",
      "verified": ""
    },
    {
      "hazard": "SWA / heavy items handling",
      "who": "Operative",
      "example": "M → L",
      "controls": "Plan routes and secure cable; split loads, use suitable lifting aids or assistance, maintain good posture and gloves where appropriate.",
      "initial": "",
      "residual": "",
      "verified": ""
    },
    {
      "hazard": "Slips / trips / occupied areas",
      "who": "All persons",
      "example": "M → L",
      "controls": "Keep cables and waste controlled, segregate work zone, maintain access/egress and clear debris as work progresses.",
      "initial": "",
      "residual": "",
      "verified": ""
    },
    {
      "hazard": "Shared site / lone working",
      "who": "Operative, others",
      "example": "M → L",
      "controls": "Coordinate with other trades; agree contact/check-in procedure for lone work and identify emergency help arrangements.",
      "initial": "",
      "residual": "",
      "verified": ""
    },
    {
      "hazard": "Shower / damp locations",
      "who": "Operative, occupants",
      "example": "H → L",
      "controls": "Confirm electrical design against relevant BS 7671 bathroom requirements, equipment suitability and RCD/bonding provisions; keep area dry during work.",
      "initial": "",
      "residual": "",
      "verified": ""
    }
  ],
  "method": "Brief client / principal contractor; agree the work boundary, affected services, access, protection of other people, waste route, emergency plan and safe shutdown windows.\n\nCarry out a site walk-through and identify construction fabric, existing circuits, service routes, access constraints, dust/noise, other trades and any asbestos information. Stop for unidentified high-risk materials.\n\nConfirm the electrical design: supply capacity, earthing and bonding, cable routes and protection, protective devices, RCD/SPD requirements, appropriate IP ratings and special-location requirements as applicable.\n\nMake the relevant installation dead: identify every source, isolate, lock off, attach warning and prove dead at the work point using suitable instruments and a proving method.\n\nInstall containment, cable supports and wiring using suitable tools and mechanical protection. Protect finished surfaces, isolate the work zone and use dust controls. Check SWA glands, earth continuity and enclosures where relevant.\n\nFit, terminate and label equipment to manufacturer instructions and the approved design; check torque requirements where specified and use suitably rated accessories and protective devices.\n\nVisually inspect and complete dead tests before any controlled energisation. Carry out necessary live tests by a competent person with exclusion and guarding arrangements.\n\nRectify defects and re-test. Complete the correct Electrical Installation Certificate or Minor Electrical Installation Works Certificate, with schedules/results as applicable; do not certify incomplete or unverified work.\n\nRestore supplies and leave installation safe; brief customer on isolation, protective devices and limitations; hand over appropriate instructions/certification. Arrange Building Regulations notification where applicable and lawfully permitted.",
  "ppe": "Safety footwear, suitable workwear and eye protection; task-appropriate gloves/hearing protection/RPE; suitable access equipment; insulated hand tools and service detector as applicable; approved lock-off kit, voltage indicator/proving method and calibrated / verified test instruments.",
  "emergency": "Stop and make safe for unidentified live conductors, unsafe access, suspected asbestos, uncontrolled dust, water ingress, damaged equipment, missing isolation, inadequate supervision or work outside competence. Report to the responsible person/client and revise RAMS before restarting.",
  "siteConsiderations": "Confirm the intended use, existing services and wiring, design requirements, inspection access, special locations, other trades and any building work that affects the installation. Record applicable controls and variations for each project.",
  "ramsChecks": [
    "Site access / emergency arrangements agreed",
    "Isolation points and all sources identified",
    "Welfare / first aid in place",
    "Existing cables and concealed services assessed",
    "Asbestos information checked for intrusive work",
    "Others protected",
    "Access equipment checked",
    "Dust / noise controls chosen",
    "Approved drawings / design / scope available"
  ],
  "completionChecks": [
    "Final job scope, relevant plans and client variations recorded.",
    "Electrical design, supply arrangement, capacity, earthing and bonding assessed.",
    "Consumer unit, devices, SPD/RCD selection and labels checked against design.",
    "Cable routes, protection, supports, accessories and SWA glands / earthing inspected.",
    "Bathroom / shower electrical zones and protection checked where applicable.",
    "Dead inspection and tests completed; live testing controlled and completed safely.",
    "Test results checked against BS 7671 and any defects rectified / re-tested.",
    "Correct certificate and associated inspection / test schedules completed and signed.",
    "Circuit chart, warning labels and customer handover information provided.",
    "Photographs, drawings, invoice / quote and relevant material data filed.",
    "Building Regulations obligations and any required lawful notification checked.",
    "Site left clean and safe; customer instructed on protective devices and limitations."
  ],
  "reviewChecks": [
    "Current business registration and relevant scheme membership details, where held; check applicable scope and renewals.",
    "Current insurance schedules appropriate to the work undertaken, including public liability and professional indemnity where required. Check limits, activities and exclusions.",
    "Original qualification certificates and current identification, competence and training evidence.",
    "Current BS 7671 and applicable technical references, Building Regulations and safe working guidance.",
    "Test instrument calibration / verification evidence, serial numbers and routine accuracy check records.",
    "Correctly completed and signed certificates, inspection schedules, test results, design information and photographs for applicable jobs.",
    "Job register, quotations, orders, invoices, customer agreements and applicable Building Regulations records.",
    "Signed health and safety policy, completed job-specific RAMS, complaints and incident registers, CPD, and follow-up actions."
  ],
  "assessmentChecks": [
    "Confirm scheme instructions, appointment, scope and identification required.",
    "Check qualifications, competence and supervision evidence.",
    "Verify relevant insurance schedules, business records and applicable scope.",
    "Check current technical references and business policies.",
    "Review instrument register, calibration evidence and functional check records.",
    "Prepare suitable demonstration job(s), design information, inspection and test results and relevant certificates.",
    "Check job-specific RAMS, safe working arrangements and completion evidence.",
    "Review complaints records, CPD, incident records and follow-up actions.",
    "Review applicable notification responsibilities and outstanding remedial work.",
    "Confirm evidence and questions for the assessment; no approval assumed."
  ]
}
;
export default templates;
