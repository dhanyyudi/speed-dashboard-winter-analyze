/**
 * Main Application Module
 * Coordinates all components and handles initialization
 */

const App = {
  // Initialize application
  init: function () {
    // Set up event listeners
    this.setupEventListeners();

    // Show welcome popup after page load
    setTimeout(() => {
      DataManager.showWelcomePopup();
    }, 500);
  },

  // Set up event listeners
  setupEventListeners: function () {
    // Handle window resize for responsive charts
    window.addEventListener(
      "resize",
      this.debounce(() => {
        if (DataManager.currentData.length > 0) {
          ChartManager.initializeCharts(DataManager.currentData);
        }
      }, 250)
    );

    // Handle keyboard shortcuts
    document.addEventListener("keydown", (e) => {
      // Ctrl/Cmd + O: Open file
      if ((e.ctrlKey || e.metaKey) && e.key === "o") {
        e.preventDefault();
        DataManager.uploadCSV();
      }
      // Ctrl/Cmd + L: Load sample data
      if ((e.ctrlKey || e.metaKey) && e.key === "l") {
        e.preventDefault();
        DataManager.loadSampleData();
      }
      // Escape: Close modals
      if (e.key === "Escape") {
        DataManager.hideManualInput();
      }
    });
  },

  // Update analysis and insights
  updateAnalysis: function (data) {
    if (!data || data.length === 0) return;

    // Update summary cards
    this.updateSummaryCards();

    // Update insights
    this.updateInsights();
  },

  // Update summary cards
  updateSummaryCards: function () {
    const stats = DataManager.calculateStats();

    // Calculate aggregates
    const avgWinter =
      stats.reduce((sum, s) => sum + s.winter, 0) / stats.length;
    const avgNonWinter =
      stats.reduce((sum, s) => sum + s.nonWinter, 0) / stats.length;
    const avgReduction = (
      ((avgNonWinter - avgWinter) / avgNonWinter) *
      100
    ).toFixed(1);
    const maxImpacted = stats.reduce((max, s) =>
      parseFloat(s.reduction) > parseFloat(max.reduction) ? s : max
    );
    const minImpacted = stats.reduce((min, s) =>
      parseFloat(s.reduction) < parseFloat(min.reduction) ? s : min
    );

    // Build HTML
    const summaryHTML = `
            <div class="summary-card">
                <div class="value">${avgWinter.toFixed(1)} km/h</div>
                <div class="label">Avg Winter Speed</div>
            </div>
            <div class="summary-card">
                <div class="value">${avgNonWinter.toFixed(1)} km/h</div>
                <div class="label">Avg Non-Winter Speed</div>
            </div>
            <div class="summary-card">
                <div class="value">${avgReduction}%</div>
                <div class="label">Avg Speed Reduction</div>
            </div>
            <div class="summary-card">
                <div class="value">${this.formatRoadType(
                  maxImpacted.roadType
                )}</div>
                <div class="label">Most Impacted</div>
            </div>
            <div class="summary-card">
                <div class="value">${this.formatRoadType(
                  minImpacted.roadType
                )}</div>
                <div class="label">Least Impacted</div>
            </div>
            <div class="summary-card">
                <div class="value">${stats.length}</div>
                <div class="label">Road Types</div>
            </div>
        `;

    document.getElementById("summaryCards").innerHTML = summaryHTML;
  },

  // Update insights
  updateInsights: function () {
    const stats = DataManager.calculateStats();
    const insights = [];

    // Sort by reduction percentage
    const sortedStats = [...stats].sort(
      (a, b) => parseFloat(b.reduction) - parseFloat(a.reduction)
    );

    // General insights
    const avgWinter =
      stats.reduce((sum, s) => sum + s.winter, 0) / stats.length;
    const avgNonWinter =
      stats.reduce((sum, s) => sum + s.nonWinter, 0) / stats.length;
    const avgReduction = (
      ((avgNonWinter - avgWinter) / avgNonWinter) *
      100
    ).toFixed(1);

    // Main insight
    insights.push(
      `<strong>Overall Impact:</strong> Winter conditions reduce average road speeds by ` +
        `<span class="highlight">${avgReduction}%</span> across all road types ` +
        `(${avgNonWinter.toFixed(1)} → ${avgWinter.toFixed(1)} km/h).`
    );

    // Categorize road types by impact
    const highImpact = sortedStats.filter((s) => parseFloat(s.reduction) > 15);
    const moderateImpact = sortedStats.filter(
      (s) => parseFloat(s.reduction) > 5 && parseFloat(s.reduction) <= 15
    );
    const lowImpact = sortedStats.filter((s) => parseFloat(s.reduction) <= 5);

    // High impact roads
    if (highImpact.length > 0) {
      insights.push(
        `<strong>High Impact Roads (>15% reduction):</strong> ` +
          highImpact
            .map((s) => `${this.formatRoadType(s.roadType)} (${s.reduction}%)`)
            .join(", ")
      );
    }

    // Moderate impact roads
    if (moderateImpact.length > 0) {
      insights.push(
        `<strong>Moderate Impact Roads (5-15% reduction):</strong> ` +
          moderateImpact
            .map((s) => `${this.formatRoadType(s.roadType)} (${s.reduction}%)`)
            .join(", ")
      );
    }

    // Low impact roads
    if (lowImpact.length > 0) {
      insights.push(
        `<strong>Low Impact Roads (<5% reduction):</strong> ` +
          lowImpact
            .map((s) => `${this.formatRoadType(s.roadType)} (${s.reduction}%)`)
            .join(", ")
      );
    }

    // Specific insights for top and bottom performers
    const mostImpacted = sortedStats[0];
    const leastImpacted = sortedStats[sortedStats.length - 1];

    insights.push(
      `<strong>Most Affected:</strong> <span class="highlight">${this.formatRoadType(
        mostImpacted.roadType
      )}</span> roads ` +
        `experience the highest winter impact with ${mostImpacted.reduction}% speed reduction ` +
        `(${mostImpacted.nonWinter.toFixed(1)} → ${mostImpacted.winter.toFixed(
          1
        )} km/h).`
    );

    insights.push(
      `<strong>Most Resilient:</strong> <span class="highlight">${this.formatRoadType(
        leastImpacted.roadType
      )}</span> roads ` +
        `show minimal winter impact with only ${leastImpacted.reduction}% reduction ` +
        `(${leastImpacted.nonWinter.toFixed(
          1
        )} → ${leastImpacted.winter.toFixed(1)} km/h).`
    );

    // Safety recommendations based on data
    if (avgReduction > 15) {
      insights.push(
        `<strong>⚠️ Safety Alert:</strong> Significant speed reductions (>15%) indicate ` +
          `hazardous winter driving conditions. Enhanced safety measures and winter maintenance ` +
          `programs are strongly recommended.`
      );
    } else if (avgReduction > 10) {
      insights.push(
        `<strong>⚠️ Safety Note:</strong> Moderate speed reductions (10-15%) suggest ` +
          `challenging winter conditions. Regular road maintenance and driver awareness ` +
          `campaigns are recommended.`
      );
    }

    // Speed variance insight
    const speedVariances = stats.map((s) => Math.abs(s.nonWinter - s.winter));
    const maxVariance = Math.max(...speedVariances);
    const minVariance = Math.min(...speedVariances);

    if (maxVariance - minVariance > 10) {
      insights.push(
        `<strong>Variance Analysis:</strong> High variability in seasonal speed changes ` +
          `(${minVariance.toFixed(1)} to ${maxVariance.toFixed(
            1
          )} km/h difference) suggests ` +
          `road-specific factors affecting winter performance.`
      );
    }

    // Road type patterns
    const primaryRoads = stats.filter((s) =>
      ["primary", "trunk", "motorway"].includes(s.roadType.toLowerCase())
    );
    const secondaryRoads = stats.filter((s) =>
      ["secondary", "tertiary"].includes(s.roadType.toLowerCase())
    );
    const residentialRoads = stats.filter((s) =>
      ["residential", "living_street", "service"].includes(
        s.roadType.toLowerCase()
      )
    );

    if (primaryRoads.length > 0 && secondaryRoads.length > 0) {
      const primaryAvgReduction =
        primaryRoads.reduce((sum, s) => sum + parseFloat(s.reduction), 0) /
        primaryRoads.length;
      const secondaryAvgReduction =
        secondaryRoads.reduce((sum, s) => sum + parseFloat(s.reduction), 0) /
        secondaryRoads.length;

      if (primaryAvgReduction > secondaryAvgReduction) {
        insights.push(
          `<strong>Road Hierarchy Pattern:</strong> Primary/trunk roads show ` +
            `${(primaryAvgReduction - secondaryAvgReduction).toFixed(
              1
            )}% more winter impact ` +
            `than secondary roads, likely due to higher baseline speeds.`
        );
      }
    }

    // Data quality note
    const dataPoints = DataManager.currentData.length;
    insights.push(
      `<strong>Data Coverage:</strong> Analysis based on ${dataPoints} data points ` +
        `covering ${stats.length} road types across winter and non-winter seasons.`
    );

    // Update the insights list
    document.getElementById("insightsList").innerHTML = insights
      .map((i) => `<li>${i}</li>`)
      .join("");
  },

  // Format road type for display
  formatRoadType: function (roadType) {
    return (
      roadType.charAt(0).toUpperCase() + roadType.slice(1).replace(/_/g, " ")
    );
  },

  // Debounce function for resize events
  debounce: function (func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  },

  // Export data as CSV
  exportData: function () {
    const stats = DataManager.calculateStats();
    const csvContent = [
      [
        "Road Type",
        "Winter Speed (km/h)",
        "Non-Winter Speed (km/h)",
        "Reduction (%)",
      ],
      ...stats.map((s) => [
        s.roadType,
        s.winter.toFixed(2),
        s.nonWinter.toFixed(2),
        s.reduction,
      ]),
    ];

    const csv = csvContent.map((row) => row.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `road-speed-analysis-${
      new Date().toISOString().split("T")[0]
    }.csv`;
    a.click();
    window.URL.revokeObjectURL(url);

    Swal.fire({
      icon: "success",
      title: "Export Successful",
      text: "Analysis data has been exported as CSV",
      timer: 2000,
      showConfirmButton: false,
    });
  },

  // Print charts
  printCharts: function () {
    window.print();

    Swal.fire({
      icon: "info",
      title: "Print Dialog Opened",
      text: "Select your printer to print the dashboard",
      timer: 2000,
      showConfirmButton: false,
    });
  },

  // Show help dialog
  showHelp: function () {
    Swal.fire({
      title: "How to Use This Dashboard",
      html: `
                <div style="text-align: left; max-height: 400px; overflow-y: auto;">
                    <h4>📊 Loading Data</h4>
                    <ul>
                        <li><strong>Manual Input:</strong> Enter data in format: road_type,season,speed_kmph</li>
                        <li><strong>CSV Upload:</strong> Upload a CSV file with columns: highway, season, speed_kmph</li>
                        <li><strong>Sample Data:</strong> Load pre-configured demonstration data</li>
                    </ul>
                    
                    <h4>📈 Understanding Charts</h4>
                    <ul>
                        <li><strong>Bar Chart:</strong> Direct comparison of speeds between seasons</li>
                        <li><strong>Radar Chart:</strong> Multi-dimensional view of speed patterns</li>
                        <li><strong>Reduction Chart:</strong> Percentage decrease in winter speeds</li>
                        <li><strong>Line Chart:</strong> Seasonal transition visualization</li>
                    </ul>
                    
                    <h4>🎯 Key Metrics</h4>
                    <ul>
                        <li><strong>Winter:</strong> December - February</li>
                        <li><strong>Non-Winter:</strong> March - November</li>
                        <li><strong>Reduction %:</strong> (Non-Winter - Winter) / Non-Winter × 100</li>
                    </ul>
                    
                    <h4>⌨️ Keyboard Shortcuts</h4>
                    <ul>
                        <li><strong>Ctrl/Cmd + O:</strong> Open CSV file</li>
                        <li><strong>Ctrl/Cmd + L:</strong> Load sample data</li>
                        <li><strong>Escape:</strong> Close dialogs</li>
                    </ul>
                    
                    <h4>📤 Additional Features</h4>
                    <ul>
                        <li>CSV files can include additional columns for extended analysis</li>
                        <li>Charts automatically update when new data is loaded</li>
                        <li>Insights are generated based on data patterns</li>
                    </ul>
                </div>
            `,
      width: "600px",
      confirmButtonText: "Got it!",
      confirmButtonColor: "#1e3c72",
    });
  },
};

// Initialize application when DOM is ready
document.addEventListener("DOMContentLoaded", function () {
  App.init();
});
