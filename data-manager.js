/**
 * Data Manager Module
 * Handles all data operations including CSV parsing, validation, and storage
 */

const DataManager = {
  // Current dataset
  currentData: [],
  additionalColumns: {},

  // Show data loading options
  showDataOptions: function () {
    Swal.fire({
      title: "Choose Data Input Method",
      html: `
                <div style="text-align: left; padding: 20px;">
                    <p style="margin-bottom: 15px;">Select how you want to load your data:</p>
                    <div style="display: flex; flex-direction: column; gap: 10px;">
                        <button onclick="DataManager.showManualInput(); Swal.close();" 
                                class="swal2-confirm swal2-styled" style="width: 100%;">
                            📝 Manual Input
                        </button>
                        <button onclick="DataManager.uploadCSV(); Swal.close();" 
                                class="swal2-confirm swal2-styled" style="width: 100%;">
                            📁 Upload CSV File
                        </button>
                        <button onclick="DataManager.loadSampleData(); Swal.close();" 
                                class="swal2-confirm swal2-styled" style="width: 100%;">
                            📊 Load Sample Data
                        </button>
                    </div>
                </div>
            `,
      showConfirmButton: false,
      showCloseButton: true,
      width: "400px",
    });
  },

  // Show initial welcome popup
  showWelcomePopup: function () {
    Swal.fire({
      title: "Welcome to Road Speed Analysis",
      html: `
                <div style="text-align: left; padding: 10px;">
                    <p style="margin-bottom: 20px;">This dashboard analyzes traffic speed differences between winter and non-winter seasons.</p>
                    <p style="margin-bottom: 15px;"><strong>Get started by loading your data:</strong></p>
                </div>
            `,
      icon: "info",
      confirmButtonText: "Load Data",
      showCancelButton: true,
      cancelButtonText: "Use Sample Data",
      confirmButtonColor: "#1e3c72",
      cancelButtonColor: "#28a745",
    }).then((result) => {
      if (result.isConfirmed) {
        this.showDataOptions();
      } else if (result.dismiss === Swal.DismissReason.cancel) {
        this.loadSampleData();
      }
    });
  },

  // Show manual input area
  showManualInput: function () {
    document.getElementById("manualInputArea").style.display = "block";
    document.getElementById("dataInput").focus();
  },

  // Hide manual input area
  hideManualInput: function () {
    document.getElementById("manualInputArea").style.display = "none";
    document.getElementById("dataInput").value = "";
  },

  // Process manual data input
  processManualData: function () {
    const input = document.getElementById("dataInput").value.trim();
    if (!input) {
      Swal.fire("Error", "Please enter some data", "error");
      return;
    }

    const data = this.parseManualInput(input);
    if (data && data.length > 0) {
      this.currentData = data;
      this.hideManualInput();
      this.onDataLoaded();

      Swal.fire({
        icon: "success",
        title: "Data Loaded Successfully",
        text: `Loaded ${data.length} records`,
        timer: 2000,
        showConfirmButton: false,
      });
    } else {
      Swal.fire(
        "Error",
        "Invalid data format. Please check your input.",
        "error"
      );
    }
  },

  // Parse manual input
  parseManualInput: function (input) {
    const lines = input.split("\n").filter((line) => line.trim());
    const data = [];

    for (const line of lines) {
      const parts = line.split(",").map((p) => p.trim());
      if (parts.length >= 3) {
        data.push({
          roadType: parts[0],
          season: parts[1],
          speed: parseFloat(parts[2]),
        });
      }
    }

    return data;
  },

  // Trigger CSV upload
  uploadCSV: function () {
    document.getElementById("csvFileInput").click();
  },

  // Handle CSV file upload
  handleFileUpload: function (event) {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.name.endsWith(".csv")) {
      Swal.fire("Error", "Please upload a CSV file", "error");
      return;
    }

    this.showLoading();

    Papa.parse(file, {
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      complete: (results) => {
        this.hideLoading();
        this.processCSVData(results.data);
        event.target.value = ""; // Reset file input
      },
      error: (error) => {
        this.hideLoading();
        Swal.fire(
          "Error",
          "Failed to parse CSV file: " + error.message,
          "error"
        );
      },
    });
  },

  // Process CSV data
  processCSVData: function (csvData) {
    if (!csvData || csvData.length === 0) {
      Swal.fire("Error", "CSV file is empty", "error");
      return;
    }

    const processedData = [];
    this.additionalColumns = {};

    // Track additional columns
    const standardColumns = ["highway", "season", "speed_kmph"];
    const firstRow = csvData[0];

    for (const key in firstRow) {
      if (!standardColumns.includes(key.toLowerCase())) {
        this.additionalColumns[key] = [];
      }
    }

    // Process each row
    csvData.forEach((row) => {
      // Get road type (highway column)
      const roadType = row.highway || row.road_type || "";
      const season = row.season || "";
      const speed = parseFloat(row.speed_kmph || row.speed || 0);

      if (roadType && season && speed > 0) {
        processedData.push({
          roadType: roadType,
          season: season,
          speed: speed,
        });

        // Store additional column data
        for (const key in this.additionalColumns) {
          if (row[key] !== undefined) {
            this.additionalColumns[key].push({
              roadType: roadType,
              season: season,
              value: row[key],
            });
          }
        }
      }
    });

    if (processedData.length > 0) {
      this.currentData = processedData;
      this.onDataLoaded();

      // Show success message with details
      let message = `Successfully loaded ${processedData.length} records`;
      if (Object.keys(this.additionalColumns).length > 0) {
        message += ` with ${
          Object.keys(this.additionalColumns).length
        } additional columns`;
      }

      Swal.fire({
        icon: "success",
        title: "CSV Loaded Successfully",
        text: message,
        timer: 3000,
        showConfirmButton: false,
      });
    } else {
      Swal.fire("Error", "No valid data found in CSV file", "error");
    }
  },

  // Load sample data
  loadSampleData: function () {
    const sampleData = [
      { roadType: "primary", season: "Winter", speed: 34.68 },
      { roadType: "primary", season: "Non-Winter", speed: 41.27 },
      { roadType: "residential", season: "Winter", speed: 22.44 },
      { roadType: "residential", season: "Non-Winter", speed: 22.31 },
      { roadType: "secondary", season: "Winter", speed: 28.5 },
      { roadType: "secondary", season: "Non-Winter", speed: 32.15 },
      { roadType: "tertiary", season: "Winter", speed: 25.3 },
      { roadType: "tertiary", season: "Non-Winter", speed: 29.8 },
      { roadType: "trunk", season: "Winter", speed: 38.2 },
      { roadType: "trunk", season: "Non-Winter", speed: 45.6 },
    ];

    // Simulate additional columns for demo
    this.additionalColumns = {
      total_records: [
        { roadType: "primary", season: "Winter", value: 1809 },
        { roadType: "primary", season: "Non-Winter", value: 2341 },
        { roadType: "residential", season: "Winter", value: 5613 },
        { roadType: "residential", season: "Non-Winter", value: 6877 },
      ],
      total_length_meters: [
        { roadType: "primary", season: "Winter", value: 182462.6 },
        { roadType: "primary", season: "Non-Winter", value: 245678.3 },
        { roadType: "residential", season: "Winter", value: 463177.1 },
        { roadType: "residential", season: "Non-Winter", value: 589234.7 },
      ],
    };

    this.currentData = sampleData;
    this.onDataLoaded();

    Swal.fire({
      icon: "success",
      title: "Sample Data Loaded",
      text: "Using demonstration data with 5 road types",
      timer: 2000,
      showConfirmButton: false,
    });
  },

  // Clear all data
  clearData: function () {
    Swal.fire({
      title: "Clear All Data?",
      text: "This will remove all loaded data and charts",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, clear it!",
    }).then((result) => {
      if (result.isConfirmed) {
        this.currentData = [];
        this.additionalColumns = {};
        this.hideAllSections();

        Swal.fire({
          icon: "success",
          title: "Data Cleared",
          text: "All data has been removed",
          timer: 1500,
          showConfirmButton: false,
        });
      }
    });
  },

  // Called when data is successfully loaded
  onDataLoaded: function () {
    // Show all sections
    document.getElementById("summaryCards").style.display = "grid";
    document.getElementById("mainDashboard").style.display = "grid";
    document.getElementById("insightsSection").style.display = "block";

    // Show additional stats if available
    if (Object.keys(this.additionalColumns).length > 0) {
      document.getElementById("additionalStats").style.display = "block";
      this.displayAdditionalStats();
    }

    // Initialize charts and analysis
    ChartManager.initializeCharts(this.currentData);
    App.updateAnalysis(this.currentData);
  },

  // Display additional statistics from CSV
  displayAdditionalStats: function () {
    const statsGrid = document.getElementById("additionalStatsGrid");
    let html = "";

    for (const [columnName, data] of Object.entries(this.additionalColumns)) {
      if (data.length > 0) {
        // Calculate aggregates
        const winterData = data.filter((d) => d.season === "Winter");
        const nonWinterData = data.filter((d) => d.season === "Non-Winter");

        const winterSum = winterData.reduce(
          (sum, d) => sum + (parseFloat(d.value) || 0),
          0
        );
        const nonWinterSum = nonWinterData.reduce(
          (sum, d) => sum + (parseFloat(d.value) || 0),
          0
        );

        html += `
                    <div class="additional-stat-item">
                        <div class="stat-title">${this.formatColumnName(
                          columnName
                        )}</div>
                        <div class="stat-value">
                            W: ${this.formatNumber(winterSum)} | 
                            NW: ${this.formatNumber(nonWinterSum)}
                        </div>
                    </div>
                `;
      }
    }

    statsGrid.innerHTML = html;
  },

  // Format column name for display
  formatColumnName: function (name) {
    return name.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());
  },

  // Format number for display
  formatNumber: function (num) {
    if (num > 1000000) {
      return (num / 1000000).toFixed(1) + "M";
    } else if (num > 1000) {
      return (num / 1000).toFixed(1) + "K";
    } else {
      return num.toFixed(0);
    }
  },

  // Hide all sections
  hideAllSections: function () {
    document.getElementById("summaryCards").style.display = "none";
    document.getElementById("mainDashboard").style.display = "none";
    document.getElementById("insightsSection").style.display = "none";
    document.getElementById("additionalStats").style.display = "none";
  },

  // Show loading overlay
  showLoading: function () {
    document.getElementById("loadingOverlay").classList.add("active");
  },

  // Hide loading overlay
  hideLoading: function () {
    document.getElementById("loadingOverlay").classList.remove("active");
  },

  // Get processed data for charts
  getProcessedData: function () {
    const roadTypes = [...new Set(this.currentData.map((d) => d.roadType))];
    const winterData = roadTypes.map((type) => {
      const item = this.currentData.find(
        (d) => d.roadType === type && d.season === "Winter"
      );
      return item ? item.speed : 0;
    });
    const nonWinterData = roadTypes.map((type) => {
      const item = this.currentData.find(
        (d) => d.roadType === type && d.season === "Non-Winter"
      );
      return item ? item.speed : 0;
    });

    return { roadTypes, winterData, nonWinterData };
  },

  // Calculate statistics
  calculateStats: function () {
    const { roadTypes, winterData, nonWinterData } = this.getProcessedData();
    const stats = [];

    roadTypes.forEach((roadType, index) => {
      const winter = winterData[index];
      const nonWinter = nonWinterData[index];
      const reduction =
        nonWinter > 0 ? ((nonWinter - winter) / nonWinter) * 100 : 0;
      stats.push({
        roadType,
        winter,
        nonWinter,
        reduction: reduction.toFixed(1),
      });
    });

    return stats;
  },
};
