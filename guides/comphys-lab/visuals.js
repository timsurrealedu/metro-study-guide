/* Computational Physics Lab · Interactive GUI & Plot Walkthroughs */

Kit.gui("k-1-1", {
  alt: "Downloading PPE Web App and inspecting simulator_interface folder",
  frames: {
    dl: { img: "assets/s01-downloads.webp", w: 1280, h: 708, app: "pythonpowerelectronics.com · Downloads" },
    fd: { img: "assets/s01-folder.webp", w: 1280, h: 708, app: "File Explorer · ppe_webapp_py3_4_3_0" }
  },
  steps: [
    {
      frame: "dl",
      t: "Pick the Web App version (not Command Line)",
      d: "Download Version 4.3.0 Web app so you get the Django browser interface instead of CLI-only mode.",
      zoom: "auto",
      marks: [
        { kind: "box", x: 90, y: 525, w: 810, h: 65, n: 1, label: "Download Web app", role: "r" },
        { kind: "box", x: 90, y: 615, w: 810, h: 65, pos: "bottom", label: "Skip Command line", role: "k" },
        { kind: "arrow", from: [260, 455], to: [195, 520], curve: -18, role: "r" }
      ]
    },
    {
      frame: "dl",
      t: "Click the Web App accordion to download",
      d: "Click directly on the Version 4.3.0 Web app bar on the page.",
      hotspot: {
        q: "Click the correct PPE edition to download for this lab:",
        target: [90, 525, 810, 65],
        ok: "Yes! Version 4.3.0 Web app includes simulator_interface and manage.py.",
        hint: "Look under 'Latest versions' for the Web app row, not Command line."
      }
    },
    {
      frame: "fd",
      t: "Verify simulator_interface contains manage.py",
      d: "Inside the extracted archive, open simulator_interface and confirm manage.py is present.",
      zoom: "auto",
      marks: [
        { kind: "box", x: 622, y: 76, w: 94, h: 24, n: 1, label: "simulator_interface/" },
        { kind: "box", x: 58, y: 298, w: 118, h: 26, n: 2, pos: "bottom", label: "manage.py", role: "r" }
      ]
    }
  ]
});

Kit.gui("k-1-2", {
  alt: "Anaconda Prompt environment creation and requirements installation",
  frames: {
    env: { img: "assets/s01-conda-env.webp", w: 1280, h: 663, app: "Anaconda Prompt · Environment Setup" },
    ins: { img: "assets/s01-conda-install.webp", w: 1280, h: 663, app: "Anaconda Prompt · conda install" }
  },
  steps: [
    {
      frame: "env",
      t: "List existing Conda environments",
      d: "Check if ppe_python already exists before creating a duplicate.",
      cmd: "conda info --envs",
      zoom: "auto",
      marks: [
        { kind: "box", x: 182, y: 158, w: 132, h: 28, n: 1, label: "Check envs" },
        { kind: "box", x: 16, y: 460, w: 485, h: 36, n: 2, label: "ppe_python", role: "r" }
      ]
    },
    {
      frame: "env",
      t: "Activate ppe_python and cd to PPE root",
      d: "Switch from (base) to (ppe_python), switch drive letter if needed, then cd to ppe_webapp.",
      cmd: "conda activate ppe_python",
      zoom: "auto",
      marks: [
        { kind: "type", x: 185, y: 615, w: 195, h: 34, value: "conda activate ppe_python" },
        { kind: "box", x: 112, y: 725, w: 675, h: 36, n: 2, label: "Root folder with requirements.txt" }
      ]
    },
    {
      frame: "ins",
      t: "Install pinned packages from requirements.txt",
      d: "Run conda install --file requirements.txt and type y at Proceed ([y]/n)? to install Python 3.7 and Django.",
      cmd: "conda install --file requirements.txt",
      zoom: "auto",
      marks: [
        { kind: "box", x: 20, y: 695, w: 145, h: 38, n: 1, label: "Press y + Enter", role: "r" }
      ]
    }
  ]
});

Kit.gui("k-1-3", {
  alt: "Running Django migrations and opening PPE in Chrome",
  frames: {
    mig: { img: "assets/s01-migrate-run.webp", w: 1280, h: 708, app: "Anaconda Prompt · simulator_interface" },
    home: { img: "assets/s01-ppe-home.webp", w: 1280, h: 708, app: "Google Chrome · 127.0.0.1:8000" }
  },
  steps: [
    {
      frame: "mig",
      t: "Run makemigrations and migrate inside simulator_interface",
      d: "Initialize the SQLite database tables once before your first simulation.",
      cmd: "python manage.py migrate",
      zoom: "auto",
      marks: [
        { kind: "box", x: 792, y: 156, w: 170, h: 28, n: 1, label: "Run migrate" },
        { kind: "box", x: 12, y: 685, w: 270, h: 30, n: 2, label: "All OK", role: "r" }
      ]
    },
    {
      frame: "home",
      t: "Start runserver and open 127.0.0.1:8000",
      d: "Run python manage.py runserver, open 127.0.0.1:8000 in Chrome, and click Create Simulation.",
      cmd: "python manage.py runserver",
      zoom: "auto",
      marks: [
        { kind: "box", x: 95, y: 52, w: 170, h: 32, n: 1, label: "Localhost URL" },
        { kind: "click", x: 295, y: 278, label: "Create Simulation" }
      ]
    },
    {
      frame: "home",
      t: "Click Create Simulation to start a new lab circuit",
      d: "Locate the Create Simulation navigation tab on the PPE home bar.",
      hotspot: {
        q: "Click the tab that starts a brand new circuit simulation:",
        target: [245, 245, 125, 65],
        ok: "Correct! Create Simulation opens the simulation parameters form.",
        hint: "Look in the top navigation bar next to Simulation Library."
      }
    }
  ]
});

Kit.gui("k-2-1", {
  alt: "Basic resistive circuit topology in Excel CSV",
  img: "assets/s02-excel-csv.webp",
  w: 1260,
  h: 600,
  app: "Excel · resistor_ckt.csv",
  steps: [
    {
      t: "Place VoltageSource and parasitic Resistor_feeder",
      d: "Every component uses ComponentType_ComponentName. Put VoltageSource_acsource and Resistor_feeder on the left branch.",
      zoom: "auto",
      marks: [
        { kind: "box", x: 48, y: 646, w: 160, h: 38, n: 1, label: "VoltageSource_acsource" },
        { kind: "box", x: 48, y: 440, w: 112, h: 38, n: 2, label: "Resistor_feeder", role: "c" }
      ]
    },
    {
      t: "Wire Ammeter in series and Voltmeter in parallel",
      d: "Ammeter_load sits inline with Resistor_load in column K; Voltmeter_load bridges across column G.",
      zoom: "auto",
      marks: [
        { kind: "box", x: 682, y: 482, w: 102, h: 38, n: 1, label: "Ammeter_load (series)" },
        { kind: "box", x: 428, y: 562, w: 108, h: 38, n: 2, label: "Voltmeter_load (parallel)", role: "v" },
        { kind: "box", x: 682, y: 688, w: 98, h: 38, n: 3, pos: "bottom", label: "Resistor_load", role: "r" }
      ]
    }
  ]
});

Kit.gui("k-2-2", {
  alt: "Creating a simulation, uploading CSV, and processing schematics in PPE",
  frames: {
    cs: { img: "assets/s02-create-sim.webp", w: 1280, h: 708, app: "PPE · Create Simulation" },
    mp: { img: "assets/s02-main-page.webp", w: 1280, h: 708, app: "PPE · Simulation Main Page" },
    up: { img: "assets/s02-upload-csv.webp", w: 1280, h: 708, app: "PPE · Process Circuit Schematics" }
  },
  steps: [
    {
      frame: "cs",
      t: "Set time steps and Directory with circuit files",
      d: "Keep Integration step at 1e-6, Data storage larger (1e-5), paste your CSV folder path, then Save.",
      zoom: "auto",
      marks: [
        { kind: "box", x: 295, y: 258, w: 535, h: 50, n: 1, label: "Integration: 1e-6" },
        { kind: "box", x: 295, y: 356, w: 535, h: 50, n: 2, label: "Storage: 1e-5 (> 1e-6)", role: "c" },
        { kind: "box", x: 295, y: 745, w: 535, h: 50, n: 3, label: "Your CSV folder!", role: "k" },
        { kind: "arrow", from: [470, 800], to: [410, 855], curve: 18, role: "r" },
        { kind: "click", x: 380, y: 885, label: "Save Simulation Parameters" }
      ]
    },
    {
      frame: "mp",
      t: "Open Add circuit file from the Main Page",
      d: "After saving simulation parameters, click Add circuit file to upload resistor_ckt.csv.",
      zoom: "auto",
      marks: [
        { kind: "click", x: 225, y: 508, label: "Add circuit file" }
      ]
    },
    {
      frame: "up",
      t: "Process circuit schematics to check for errors",
      d: "After Save circuit file, always click Process circuit schematics and confirm zero detectable errors.",
      hotspot: {
        q: "Click the button that validates your uploaded CSV for broken wires or typos:",
        target: [100, 565, 175, 55],
        ok: "Spot on! Wait for 'The circuits do not have any detectable errors' at the bottom.",
        hint: "Look for the blue button above 'Add circuit schematic'."
      }
    }
  ]
});

Kit.gui("k-2-3", {
  alt: "Editing component parameters and plotting 60 Hz AC waveforms",
  frames: {
    ep: { img: "assets/s02-edit-params.webp", w: 1280, h: 708, app: "PPE · Edit Component Parameters" },
    ap: { img: "assets/s02-add-plot.webp", w: 1280, h: 708, app: "PPE · View Output & Add Plot" },
    wv: { img: "assets/s02-ac-wave.webp", w: 375, h: 270, app: "PPE Output · Current & Voltage (0.6–0.7 s)" }
  },
  steps: [
    {
      frame: "ep",
      t: "Set polarity cell and Save parameters",
      d: "Type the neighboring wire cell for Positive polarity towards, click Save parameters, then move to the next component.",
      zoom: "auto",
      marks: [
        { kind: "type", x: 240, y: 332, w: 115, h: 55, value: "4K" },
        { kind: "arrow", from: [298, 392], to: [255, 432], curve: 14, role: "r" },
        { kind: "click", x: 230, y: 460, label: "Save parameters" }
      ]
    },
    {
      frame: "ap",
      t: "Add waveforms and save each before Done",
      d: "In View output, Run the simulation, click Add plot, type a legend, pick Waveform source, and click Save waveform.",
      zoom: "auto",
      marks: [
        { kind: "box", x: 370, y: 622, w: 245, h: 55, n: 1, label: "Waveform legend" },
        { kind: "box", x: 370, y: 785, w: 245, h: 55, n: 2, label: "Waveform source" },
        { kind: "click", x: 412, y: 900, label: "Save waveform" }
      ]
    },
    {
      frame: "wv",
      t: "Inspect 6 clean cycles in X-Zoom 0.6–0.7 s",
      d: "At 60 Hz, 0.1 s shows 6 full peaks reaching ~169.7 V peak (120 V RMS × √2).",
      marks: [
        { kind: "circle", x: 174, y: 150, r: 24, n: 1, label: "V_peak ≈ 169.7 V", role: "r" },
        { kind: "box", x: 115, y: 880, w: 810, h: 75, n: 2, label: "0.60 to 0.70 s = 6 cycles" }
      ]
    }
  ]
});

Kit.gui("k-3-1", {
  alt: "Series resistor CSV and cell-coordinate polarity verification",
  frames: {
    csv: { img: "assets/s03-series-csv.webp", w: 1280, h: 708, app: "Excel · rckt_series.csv" },
    pol: { img: "assets/s03-polarity-split.webp", w: 1280, h: 708, app: "PPE · Series Polarity Check" }
  },
  steps: [
    {
      frame: "csv",
      t: "Locate all 3 series resistors in rckt_series.csv",
      d: "R1 (2 Ω) is at E1, R2 (3 Ω) at K6, and R3 (4 Ω) at G13 — forming a single closed loop.",
      zoom: "auto",
      marks: [
        { kind: "box", x: 250, y: 196, w: 50, h: 28, n: 1, label: "R1 = 2 Ω (E1)" },
        { kind: "box", x: 532, y: 332, w: 68, h: 28, n: 2, label: "R2 = 3 Ω (K6)" },
        { kind: "box", x: 345, y: 522, w: 48, h: 26, n: 3, pos: "bottom", label: "R3 = 4 Ω (G13)" }
      ]
    },
    {
      frame: "pol",
      t: "Match meter polarity to the adjacent Excel cell",
      d: "Ammeter_load1 is at 1G with current flowing right, so Positive polarity towards is 1H; click Save parameters.",
      zoom: "auto",
      marks: [
        { kind: "type", x: 240, y: 595, w: 115, h: 55, value: "1H" },
        { kind: "box", x: 420, y: 690, w: 185, h: 95, n: 2, label: "Verify position 1G" },
        { kind: "arrow", from: [420, 710], to: [358, 635], curve: -24, label: "Cell -> Polarity", role: "r" },
        { kind: "click", x: 230, y: 725, label: "Save parameters" }
      ]
    }
  ]
});

Kit.gui("k-3-2", {
  alt: "Series current and voltage divider plots in PPE",
  frames: {
    mp: { img: "assets/s03-multi-plot.webp", w: 1280, h: 708, app: "PPE · Multi-Plot Setup" },
    ci: { img: "assets/s03-ohms-current.webp", w: 810, h: 620, app: "PPE Output · Current.png" },
    cv: { img: "assets/s03-ohms-voltage.webp", w: 810, h: 620, app: "PPE Output · Voltage.png" }
  },
  steps: [
    {
      frame: "mp",
      t: "Create separate Current and Voltage plot groups",
      d: "Group all 4 ammeters into Current and all 3 voltmeters into Voltage, zooming X to 0.6–0.7.",
      zoom: "auto",
      marks: [
        { kind: "box", x: 420, y: 452, w: 130, h: 135, n: 1, label: "X-Zoom: 0.6 to 0.7" },
        { kind: "click", x: 432, y: 632, label: "Plot Voltage" }
      ]
    },
    {
      frame: "ci",
      t: "All 4 series currents overlap at 1.414 A peak",
      d: "Because series current is identical everywhere, Iload_1..3 and Isource trace the exact same 1 × √2 = 1.414 A curve.",
      marks: [
        { kind: "circle", x: 228, y: 115, r: 24, n: 1, label: "I_peak = 1.414 A", role: "r" },
        { kind: "box", x: 665, y: 350, w: 155, h: 180, n: 2, label: "4 overlapping curves" }
      ]
    },
    {
      frame: "cv",
      t: "Series voltages split in a 2 : 3 : 4 ratio",
      d: "Load peaks reach 2√2 (2.83 V), 3√2 (4.24 V), and 4√2 (5.66 V) — confirming Ohm's law.",
      marks: [
        { kind: "box", x: 195, y: 90, w: 70, h: 245, n: 1, label: "2 : 3 : 4 peak ratio", role: "r" }
      ]
    }
  ]
});

Kit.board("k-4-1", {
  alt: "RC Rectifier topology slide and parasitic resistor rule",
  img: "assets/s04-rc-topology.webp",
  w: 1230,
  h: 900,
  app: "Lab 4 Slide · RC Rectifier Topology",
  steps: [
    {
      t: "Note the standalone capacitor prohibition",
      d: "PPE cannot solve an ideal capacitor directly across nodes — always include a small series resistor (Resistor_Cfilter).",
      zoom: "auto",
      marks: [
        { kind: "highlight", x: 140, y: 452, w: 620, h: 62, label: "Must add parasitic resistor!", role: "c" }
      ]
    },
    {
      t: "Place Diode_D1 in series and Capacitor_filter in parallel",
      d: "Diode_D1 blocks negative half-cycles; Capacitor_filter sits in parallel with the load branch.",
      zoom: "auto",
      marks: [
        { kind: "box", x: 148, y: 576, w: 32, h: 32, n: 1, label: "Diode_D1" },
        { kind: "box", x: 800, y: 670, w: 32, h: 42, n: 2, label: "Capacitor_filter", role: "r" }
      ]
    }
  ]
});

Kit.gui("k-4-2", {
  alt: "Fixing the 1e300 numerical blow-up by raising Resistor_source",
  frames: {
    bu: { img: "assets/s04-blowup.webp", w: 860, h: 660, app: "PPE Output · 1e300 Numerical Blow-Up" },
    fx: { img: "assets/s04-fix-rsource.webp", w: 1280, h: 708, app: "PPE · Edit Resistor_Rsource" }
  },
  steps: [
    {
      frame: "bu",
      t: "Spot the 1e300 numerical blow-up",
      d: "A blank plot with 1e300 at the top-left means τ = R_parasitic × C dropped below Δt (1e-6 s).",
      marks: [
        { kind: "box", x: 162, y: 102, w: 72, h: 36, n: 1, label: "1e300 overflow!", role: "k" },
        { kind: "arrow", from: [365, 220], to: [238, 124], curve: -24, role: "k" }
      ]
    },
    {
      frame: "fx",
      t: "Raise Resistor_Rsource from 0.01 Ω to 0.1 Ω",
      d: "Edit Resistor_Rsource, change 0.01 to 0.1 so τ = R × C > Δt, and click Save parameters.",
      zoom: "auto",
      marks: [
        { kind: "type", x: 62, y: 622, w: 515, h: 50, value: "0.1" },
        { kind: "click", x: 104, y: 712, label: "Save parameters" }
      ]
    },
    {
      frame: "fx",
      t: "Click Save parameters to apply the 0.1 Ω fix",
      d: "Select the Save parameters button below the Resistor value input box.",
      hotspot: {
        q: "Click the button that saves the updated 0.1 Ω Resistor_Rsource value:",
        target: [55, 690, 98, 46],
        ok: "Fixed! Now τ > Δt and the simulation will plot cleanly.",
        hint: "Look directly below the 0.01 input field on the left."
      }
    }
  ]
});

Kit.gui("k-4-3", {
  alt: "Comparing insufficient vs sufficient capacitance in RC rectifier",
  frames: {
    low: { img: "assets/s04-low-c.webp", w: 490, h: 300, app: "RC Output · Low vs High Capacitance" },
    good: { img: "assets/s04-good-c.webp", w: 1280, h: 663, app: "PPE Output · Sufficient Capacitance (0–0.3 s)" }
  },
  steps: [
    {
      frame: "low",
      t: "Insufficient capacitance leaves pulsating drops",
      d: "When C is too small, red vload decays sharply between peaks instead of holding steady DC.",
      marks: [
        { kind: "box", x: 120, y: 150, w: 220, h: 340, n: 1, label: "Large ripple drops", role: "k" }
      ]
    },
    {
      frame: "good",
      t: "Sufficient capacitance holds vload near-flat",
      d: "Green vload stays steady while orange isource spikes >2000 A initially to charge the capacitor.",
      marks: [
        { kind: "circle", x: 198, y: 198, r: 24, n: 1, label: "Initial inrush spike", role: "k" },
        { kind: "box", x: 490, y: 800, w: 380, h: 120, n: 2, label: "Steady DC vload", role: "r" }
      ]
    }
  ]
});

Kit.gui("k-5-1", {
  alt: "RLC Rectifier topology and Inductor parameter setup",
  frames: {
    top: { img: "assets/s05-rlc-topology.webp", w: 1280, h: 708, app: "PPE + Excel · Inductive_rectifier.csv" },
    ind: { img: "assets/s05-edit-inductor.webp", w: 1280, h: 708, app: "PPE · Edit RLC Parameters" }
  },
  steps: [
    {
      frame: "top",
      t: "Place Inductor_filter in series at cell 1A",
      d: "Insert Inductor_filter right after Diode_D1 (2A) so all rectified charging current passes through it.",
      zoom: "auto",
      marks: [
        { kind: "box", x: 514, y: 173, w: 46, h: 22, n: 1, label: "Inductor_filter (1A)", role: "r" },
        { kind: "box", x: 514, y: 197, w: 46, h: 22, n: 2, pos: "bottom", label: "Diode_D1 (2A)" },
        { kind: "arrow", from: [508, 208], to: [508, 184], curve: -16, role: "r" }
      ]
    },
    {
      frame: "ind",
      t: "Set Resistor_load = 100 Ω and Inductor value",
      d: "Adjust Resistor_load to 100 Ω, then edit Inductor_filter below to test 1 mH vs 3 mH.",
      zoom: "auto",
      marks: [
        { kind: "type", x: 52, y: 562, w: 416, h: 42, value: "100.0" },
        { kind: "click", x: 90, y: 650, label: "Save parameters" }
      ]
    }
  ]
});

Kit.gui("k-5-2", {
  alt: "Interactive comparison of 1 mH vs 3 mH RLC rectifier waveforms",
  frames: {
    m1: { img: "assets/s05-rlc-1mh.webp", w: 880, h: 560, app: "PPE Output · 1 mH vs 3 mH Comparison" }
  },
  steps: [
    {
      frame: "m1",
      t: "Drag slider to compare 1 mH vs 3 mH",
      d: "Left shows 1 mH (inrush ~1130 A); right shows 3 mH (inrush cut to ~530 A, larger phase shift, slower vload rise).",
      compare: {
        img: "assets/s05-rlc-3mh.webp",
        labelBefore: "1 mH (peak ~1130)",
        labelAfter: "3 mH (peak ~530)",
        start: 0.5
      },
      dim: 0
    },
    {
      frame: "m1",
      t: "Check how 1 mH limits inrush vs pure RC",
      d: "Even 1 mH cuts the pure-RC >2000 A spike nearly in half to ~1130 A while keeping DC rise fast.",
      marks: [
        { kind: "circle", x: 268, y: 112, r: 24, n: 1, label: "1 mH peak ~1130 A", role: "c" },
        { kind: "box", x: 450, y: 480, w: 450, h: 130, n: 2, label: "Smooth vload ramp", role: "r" }
      ]
    }
  ]
});
