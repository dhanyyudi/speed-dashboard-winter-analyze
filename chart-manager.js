/**
 * Chart Manager Module
 * Handles all chart creation and updates
 */

const ChartManager = {
  // Chart instances
  charts: {
    bar: null,
    radar: null,
    reduction: null,
    line: null,
  },

  // Chart color scheme
  colors: {
    winter: "#4472C4",
    nonWinter: "#ED7D31",
    danger: "#e74c3c",
    info: "#3498db",
    success: "#28a745",
  },

  // Initialize all charts
  initializeCharts: function (data) {
    if (!data || data.length === 0) return;

    // Destroy existing charts
    this.destroyAllCharts();

    // Get processed data
    const { roadTypes, winterData, nonWinterData } =
      DataManager.getProcessedData();
    const stats = DataManager.calculateStats();

    // Create all charts
    this.createBarChart(roadTypes, winterData, nonWinterData);
    this.createRadarChart(roadTypes, winterData, nonWinterData);
    this.createReductionChart(stats);
    this.createLineChart(stats);
    this.updateStatsGrid(stats);
  },

  // Destroy all existing charts
  destroyAllCharts: function () {
    Object.keys(this.charts).forEach((key) => {
      if (this.charts[key]) {
        this.charts[key].destroy();
        this.charts[key] = null;
      }
    });
  },

  // Create bar chart
  createBarChart: function (roadTypes, winterData, nonWinterData) {
    const ctx = document.getElementById("barChart").getContext("2d");

    this.charts.bar = new Chart(ctx, {
      type: "bar",
      data: {
        labels: roadTypes.map((type) => this.formatLabel(type)),
        datasets: [
          {
            label: "Winter",
            data: winterData,
            backgroundColor: this.colors.winter,
            borderColor: this.colors.winter,
            borderWidth: 2,
            borderRadius: 8,
          },
          {
            label: "Non-Winter",
            data: nonWinterData,
            backgroundColor: this.colors.nonWinter,
            borderColor: this.colors.nonWinter,
            borderWidth: 2,
            borderRadius: 8,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          title: {
            display: true,
            text: "Average Speed by Road Type (km/h)",
            font: { size: 14 },
          },
          tooltip: {
            callbacks: {
              label: function (context) {
                return (
                  context.dataset.label +
                  ": " +
                  context.parsed.y.toFixed(1) +
                  " km/h"
                );
              },
            },
          },
        },
        scales: {
          y: {
            beginAtZero: true,
            title: {
              display: true,
              text: "Speed (km/h)",
            },
            ticks: {
              callback: function (value) {
                return value + " km/h";
              },
            },
          },
          x: {
            title: {
              display: true,
              text: "Road Type",
            },
          },
        },
        animation: {
          duration: 1000,
          easing: "easeInOutQuart",
        },
      },
    });
  },

  // Create radar chart
  createRadarChart: function (roadTypes, winterData, nonWinterData) {
    const ctx = document.getElementById("radarChart").getContext("2d");

    this.charts.radar = new Chart(ctx, {
      type: "radar",
      data: {
        labels: roadTypes.map((type) => this.formatLabel(type)),
        datasets: [
          {
            label: "Winter",
            data: winterData,
            borderColor: this.colors.winter,
            backgroundColor: this.colors.winter + "33",
            borderWidth: 2,
            pointBackgroundColor: this.colors.winter,
            pointBorderColor: "#fff",
            pointHoverBackgroundColor: "#fff",
            pointHoverBorderColor: this.colors.winter,
            pointRadius: 5,
            pointHoverRadius: 7,
          },
          {
            label: "Non-Winter",
            data: nonWinterData,
            borderColor: this.colors.nonWinter,
            backgroundColor: this.colors.nonWinter + "33",
            borderWidth: 2,
            pointBackgroundColor: this.colors.nonWinter,
            pointBorderColor: "#fff",
            pointHoverBackgroundColor: "#fff",
            pointHoverBorderColor: this.colors.nonWinter,
            pointRadius: 5,
            pointHoverRadius: 7,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          title: {
            display: true,
            text: "Speed Distribution Pattern",
            font: { size: 14 },
          },
          legend: {
            position: "bottom",
          },
        },
        scales: {
          r: {
            beginAtZero: true,
            ticks: {
              callback: function (value) {
                return value + " km/h";
              },
            },
            pointLabels: {
              font: {
                size: 12,
              },
            },
          },
        },
        animation: {
          duration: 1000,
          easing: "easeInOutQuart",
        },
      },
    });
  },

  // Create reduction chart
  createReductionChart: function (stats) {
    const ctx = document.getElementById("reductionChart").getContext("2d");

    // Sort by reduction percentage
    const sortedStats = [...stats].sort(
      (a, b) => parseFloat(b.reduction) - parseFloat(a.reduction)
    );

    this.charts.reduction = new Chart(ctx, {
      type: "bar",
      data: {
        labels: sortedStats.map((s) => this.formatLabel(s.roadType)),
        datasets: [
          {
            label: "Speed Reduction (%)",
            data: sortedStats.map((s) => parseFloat(s.reduction)),
            backgroundColor: sortedStats.map((s) =>
              parseFloat(s.reduction) > 15
                ? this.colors.danger
                : parseFloat(s.reduction) > 10
                ? this.colors.nonWinter
                : this.colors.info
            ),
            borderWidth: 0,
            borderRadius: 8,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          title: {
            display: true,
            text: "Winter Speed Reduction by Road Type (%)",
            font: { size: 14 },
          },
          tooltip: {
            callbacks: {
              label: function (context) {
                const value = context.parsed.y;
                return "Reduction: " + value.toFixed(1) + "%";
              },
              afterLabel: function (context) {
                const index = context.dataIndex;
                const stat = sortedStats[index];
                return `Winter: ${stat.winter.toFixed(
                  1
                )} km/h\nNon-Winter: ${stat.nonWinter.toFixed(1)} km/h`;
              },
            },
          },
        },
        scales: {
          y: {
            beginAtZero: true,
            title: {
              display: true,
              text: "Reduction (%)",
            },
            ticks: {
              callback: function (value) {
                return value + "%";
              },
            },
          },
          x: {
            title: {
              display: true,
              text: "Road Type (sorted by reduction)",
            },
          },
        },
        animation: {
          duration: 1000,
          easing: "easeInOutQuart",
        },
      },
    });
  },

  // Create line chart
  createLineChart: function (stats) {
    const ctx = document.getElementById("lineChart").getContext("2d");

    // Generate colors for each road type
    const lineColors = this.generateColors(stats.length);

    this.charts.line = new Chart(ctx, {
      type: "line",
      data: {
        labels: ["Non-Winter", "Winter"],
        datasets: stats.map((stat, index) => ({
          label: this.formatLabel(stat.roadType),
          data: [stat.nonWinter, stat.winter],
          borderColor: lineColors[index],
          backgroundColor: lineColors[index] + "20",
          borderWidth: 3,
          tension: 0.3,
          pointRadius: 6,
          pointHoverRadius: 8,
          pointBackgroundColor: lineColors[index],
          pointBorderColor: "#fff",
          pointBorderWidth: 2,
          pointHoverBackgroundColor: "#fff",
          pointHoverBorderColor: lineColors[index],
          pointHoverBorderWidth: 3,
        })),
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          title: {
            display: true,
            text: "Seasonal Speed Transition",
            font: { size: 14 },
          },
          legend: {
            position: "bottom",
            labels: {
              padding: 15,
              usePointStyle: true,
            },
          },
          tooltip: {
            mode: "index",
            intersect: false,
            callbacks: {
              label: function (context) {
                return (
                  context.dataset.label +
                  ": " +
                  context.parsed.y.toFixed(1) +
                  " km/h"
                );
              },
            },
          },
        },
        scales: {
          y: {
            beginAtZero: true,
            title: {
              display: true,
              text: "Speed (km/h)",
            },
            ticks: {
              callback: function (value) {
                return value + " km/h";
              },
            },
          },
          x: {
            title: {
              display: true,
              text: "Season",
            },
          },
        },
        interaction: {
          mode: "index",
          intersect: false,
        },
        animation: {
          duration: 1000,
          easing: "easeInOutQuart",
        },
      },
    });
  },

  // Update stats grid
  updateStatsGrid: function (stats) {
    const statsGrid = document.getElementById("statsGrid");

    // Sort by reduction percentage for display
    const sortedStats = [...stats].sort(
      (a, b) => parseFloat(b.reduction) - parseFloat(a.reduction)
    );

    statsGrid.innerHTML = sortedStats
      .map(
        (stat) => `
            <div class="stat-box">
                <div class="stat-value">${stat.reduction}%</div>
                <div class="stat-label">${stat.roadType}</div>
            </div>
        `
      )
      .join("");
  },

  // Format label for display
  formatLabel: function (label) {
    return label.charAt(0).toUpperCase() + label.slice(1);
  },

  // Generate colors for multiple datasets
  generateColors: function (count) {
    const colors = [];
    const baseColors = [
      "#1e3c72",
      "#e74c3c",
      "#3498db",
      "#2ecc71",
      "#f39c12",
      "#9b59b6",
      "#1abc9c",
      "#34495e",
    ];

    for (let i = 0; i < count; i++) {
      if (i < baseColors.length) {
        colors.push(baseColors[i]);
      } else {
        // Generate additional colors if needed
        const hue = ((i * 360) / count) % 360;
        colors.push(`hsl(${hue}, 70%, 50%)`);
      }
    }

    return colors;
  },
};
