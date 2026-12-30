
// Store all EV records loaded from the CSV
let vehicles = [];

// Load the CSV dataset
Papa.parse("ev_market_test.csv", {
    download: true,
    header: true,
    skipEmptyLines: true,

    complete: function(results) {
        vehicles = results.data;

        console.log("Dataset loaded successfully!");
        console.log("Total records:", vehicles.length);

        populateFilters();
        initializeDashboard();
        initializeStory();
    },

    error: function(error) {
        console.error("Error loading dataset:", error);
    }
});

// Populate dropdown filters using dataset values
function populateFilters() {

    populateDropdown("categoryFilter", "category");
    populateDropdown("batteryFilter", "battery_type");
    populateDropdown("regionFilter", "market_region");

}

// Add unique dataset values to a dropdown
function populateDropdown(elementId, columnName) {

    const dropdown = document.getElementById(elementId);

    const uniqueValues = [
        ...new Set(
            vehicles
                .map(vehicle => vehicle[columnName])
                .filter(value => value && value.trim() !== "")
        )
    ].sort();

    uniqueValues.forEach(value => {

        const option = document.createElement("option");

        option.value = value;
        option.textContent = value;

        dropdown.appendChild(option);

    });
}

// Search and filter vehicles when the button is clicked

// Search, filter and sort vehicles
document.getElementById("searchButton").addEventListener("click", function () {

    // Get values entered or selected by the user
    const searchText = document.getElementById("searchVehicle").value.toLowerCase();

    const selectedCategory = document.getElementById("categoryFilter").value;
    const selectedBattery = document.getElementById("batteryFilter").value;
    const selectedRegion = document.getElementById("regionFilter").value;

    const maxPrice = document.getElementById("maxPrice").value;
    const minRange = document.getElementById("minRange").value;

    // Get selected sorting option
    const sortOption = document.getElementById("sortVehicles").value;

    // Filter vehicles according to user preferences
    const filteredVehicles = vehicles.filter(function (vehicle) {

        const name = (vehicle.model_name || "").toLowerCase();
        const manufacturer = (vehicle.manufacturer || "").toLowerCase();

        const matchesSearch =
            name.includes(searchText) ||
            manufacturer.includes(searchText);

        const matchesCategory =
            selectedCategory === "" ||
            vehicle.category === selectedCategory;

        const matchesBattery =
            selectedBattery === "" ||
            vehicle.battery_type === selectedBattery;

        const matchesRegion =
            selectedRegion === "" ||
            vehicle.market_region === selectedRegion;

        const price = Number(vehicle.price_usd);
        const range = Number(vehicle.range_km);

        const matchesPrice =
            maxPrice === "" ||
            (Number.isFinite(price) && price <= Number(maxPrice));

        const matchesRange =
            minRange === "" ||
            (Number.isFinite(range) && range >= Number(minRange));

        return matchesSearch &&
               matchesCategory &&
               matchesBattery &&
               matchesRegion &&
               matchesPrice &&
               matchesRange;
    });


    // Sort the filtered vehicles
    filteredVehicles.sort(function (a, b) {

        switch (sortOption) {

            case "price-low":
                return Number(a.price_usd) - Number(b.price_usd);

            case "price-high":
                return Number(b.price_usd) - Number(a.price_usd);

            case "range-high":
                return Number(b.range_km) - Number(a.range_km);

            case "rating-high":
                return Number(b.customer_rating) - Number(a.customer_rating);

            default:
                return 0;
        }

    });


    // Display matching and sorted vehicles
    displayVehicles(filteredVehicles);

});



// Display filtered vehicles on the website

// Store all matching vehicles
let currentSearchResults = [];

// Track how many vehicles are currently displayed
let displayedVehicleCount = 0;

// Display 12 vehicles at a time
const vehiclesPerPage = 12;


// Display filtered vehicles on the website
function displayVehicles(results) {

    const resultsCount = document.getElementById("resultsCount");
    const vehicleResults = document.getElementById("vehicleResults");
    const loadMoreButton = document.getElementById("loadMoreButton");

    // Store the latest search results
    currentSearchResults = results;

    // Reset displayed count for a new search
    displayedVehicleCount = 0;

    resultsCount.textContent =
        "Found " + results.length + " matching vehicles";

    // Clear previous results
    vehicleResults.innerHTML = "";

    if (results.length === 0) {
        vehicleResults.textContent = "No matching vehicles found.";
        loadMoreButton.style.display = "none";
        return;
    }

    // Display the first 12 vehicles
    loadMoreVehicles();
}


// Display the next 12 vehicles
function loadMoreVehicles() {

    const vehicleResults = document.getElementById("vehicleResults");
    const loadMoreButton = document.getElementById("loadMoreButton");

    // Get the next 12 vehicles
    const nextResults = currentSearchResults.slice(
        displayedVehicleCount,
        displayedVehicleCount + vehiclesPerPage
    );

    nextResults.forEach(function (vehicle) {

        const card = document.createElement("div");
        card.className = "vehicle-card";

        const heading = document.createElement("h3");
        heading.textContent = vehicle.model_name || "Unknown Model";

        const details = document.createElement("p");
        details.textContent =
            "Manufacturer: " + (vehicle.manufacturer || "N/A") +
            " | Category: " + (vehicle.category || "N/A") +
            " | Battery: " + (vehicle.battery_type || "N/A");
const specifications = document.createElement("p");

specifications.textContent =
    "Range: " + (vehicle.range_km || "N/A") + " km" +
    " | Price: $" + (vehicle.price_usd || "N/A") +
    " | Battery Capacity: " + (vehicle.battery_capacity_kwh || "N/A") + " kWh" +
    " | Motor Power: " + (vehicle.motor_power_kw || "N/A") + " kW" +
    " | Top Speed: " + (vehicle.top_speed_kmph || "N/A") + " km/h" +
    " | Seats: " + (vehicle.num_seats || "N/A") +
    " | Customer Rating: " + (vehicle.customer_rating || "N/A") + "/5";

        card.appendChild(heading);
        card.appendChild(details);
        card.appendChild(specifications);

        vehicleResults.appendChild(card);

    });

    // Update the number of displayed vehicles
    displayedVehicleCount += nextResults.length;

    // Hide button when all vehicles are displayed
    if (displayedVehicleCount >= currentSearchResults.length) {
        loadMoreButton.style.display = "none";
    } else {
        loadMoreButton.style.display = "block";
    }
}


// Handle Load More button click
document.getElementById("loadMoreButton").addEventListener("click", loadMoreVehicles);

// Reset all EV Explorer filters
document.getElementById("resetFiltersButton").addEventListener("click", function () {

    document.getElementById("searchVehicle").value = "";
    document.getElementById("categoryFilter").value = "";
    document.getElementById("batteryFilter").value = "";
    document.getElementById("regionFilter").value = "";
    document.getElementById("sortVehicles").value = "";
    document.getElementById("maxPrice").value = "";
    document.getElementById("minRange").value = "";

    // Display all vehicles again
    displayVehicles(vehicles);

});




// Handle navigation between pages
const navLinks = document.querySelectorAll(".nav-links a");
const pages = document.querySelectorAll(".page-view");


function showPage(pageId) {

    // Hide all pages
    pages.forEach(function(page) {
        page.classList.remove("active");
    });

    // Show the selected page
    const selectedPage = document.getElementById(pageId);

    if (selectedPage) {
        selectedPage.classList.add("active");
    }

    // Update active navbar
    const navLinks = document.querySelectorAll(".nav-links a");

    navLinks.forEach(function(link) {
        link.classList.remove("active");

        if (link.dataset.page === pageId) {
            link.classList.add("active");
        }
    });
}

// Handle navbar clicks
navLinks.forEach(function(link) {

    link.addEventListener("click", function(event) {

        event.preventDefault();

        const pageId = link.getAttribute("href").substring(1);

        showPage(pageId);

    });

});

// Show Home when website first opens
showPage("home");

// Connect JavaScript with Tableau Dashboard

// CUSTOM EV DASHBOARD

let dashboardInitialized = false;

function initializeDashboard() {

    if (dashboardInitialized) return;
    dashboardInitialized = true;

    // Get dashboard filter elements
    const category = document.getElementById("dashCategory");
    const battery = document.getElementById("dashBattery");
    const region = document.getElementById("dashRegion");
    const year = document.getElementById("dashYear");

    // Populate dropdowns using CSV data
    function addOptions(dropdown, column) {

        const values = [...new Set(
            vehicles
                .map(vehicle => vehicle[column])
                .filter(value => value !== undefined && value !== "")
        )];

        values.sort();

        values.forEach(value => {
            const option = document.createElement("option");
            option.value = value;
            option.textContent = value;
            dropdown.appendChild(option);
        });
    }

    addOptions(category, "category");
    addOptions(battery, "battery_type");
    addOptions(region, "market_region");
    addOptions(year, "model_year");

    // Filter records according to selections
    function getFilteredVehicles() {

        return vehicles.filter(vehicle => {

            return (
                (category.value === "All" ||
                    vehicle.category === category.value) &&

                (battery.value === "All" ||
                    vehicle.battery_type === battery.value) &&

                (region.value === "All" ||
                    vehicle.market_region === region.value) &&

                (year.value === "All" ||
                    String(vehicle.model_year) === year.value)
            );

        });
    }
    // Export filtered Dashboard data as CSV
document.getElementById("exportDashboardCSV").addEventListener("click", function () {

    const filteredData = getFilteredVehicles();

    if (filteredData.length === 0) {
        alert("No data available to export.");
        return;
    }

    const csv = Papa.unparse(filteredData);

    const blob = new Blob([csv], {
        type: "text/csv;charset=utf-8;"
    });

    const link = document.createElement("a");

    link.href = URL.createObjectURL(blob);
    link.download = "EV_Dashboard_Filtered_Data.csv";

    link.click();

    URL.revokeObjectURL(link.href);

});

    // Update KPI cards
    function updateKPIs(data) {

        const total = data.length;

        const manufacturers = new Set(
            data.map(vehicle => vehicle.manufacturer)
                .filter(Boolean)
        ).size;

        const ranges = data
            .map(vehicle => Number(vehicle.range_km))
            .filter(value => Number.isFinite(value) && value > 0);

        const prices = data
            .map(vehicle => Number(vehicle.price_usd))
            .filter(value => Number.isFinite(value) && value > 0);

        const averageRange = ranges.length
            ? ranges.reduce((sum, value) => sum + value, 0) / ranges.length
            : 0;

        const averagePrice = prices.length
            ? prices.reduce((sum, value) => sum + value, 0) / prices.length
            : 0;

        document.getElementById("totalVehicles").textContent =
            total.toLocaleString("en-IN");

        document.getElementById("totalManufacturers").textContent =
            manufacturers.toLocaleString("en-IN");

        document.getElementById("averageRange").textContent =
            Math.round(averageRange) + " km";

        document.getElementById("averagePrice").textContent =
            "$" + Math.round(averagePrice).toLocaleString("en-US");
    }

    // Dashboard charts will be added in the next step
   
// Create chart objects
let categoryChartInstance;
let batteryChartInstance;
let yearChartInstance;
let regionChartInstance;

// Count records by a particular column
function countBy(data, column) {

    const counts = {};

    data.forEach(vehicle => {
        const value = vehicle[column];

        if (value) {
            counts[value] = (counts[value] || 0) + 1;
        }
    });

    return counts;
}

// Update dashboard and charts
function updateDashboard() {

    const filteredData = getFilteredVehicles();

    updateKPIs(filteredData);

    // Prepare chart data
    const categoryData = countBy(filteredData, "category");
    const batteryData = countBy(filteredData, "battery_type");
    const regionData = countBy(filteredData, "market_region");
  // Calculate total annual EV sales by model year
const yearData = {};

filteredData.forEach(function(vehicle) {

    const year = vehicle.model_year;
    const sales = Number(vehicle.annual_sales_units);

    if (Number.isFinite(sales)) {
        yearData[year] = (yearData[year] || 0) + sales;
    }

});
// Reset Dashboard Filters
document.getElementById("resetDashboardFilters").addEventListener("click", function () {

    document.getElementById("dashCategory").value = "All";
    document.getElementById("dashBattery").value = "All";
    document.getElementById("dashRegion").value = "All";
    document.getElementById("dashYear").value = "All";

    // Refresh dashboard with all data
    updateDashboard();

});

    // Vehicles by Category
    if (categoryChartInstance) categoryChartInstance.destroy();

    categoryChartInstance = new Chart(
        document.getElementById("categoryChart"),
        {
            type: "bar",
            data: {
                labels: Object.keys(categoryData),
                datasets: [{
                    label: "Number of Vehicles",
                    data: Object.values(categoryData)
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false
            }
        }
    );

    // Battery Type Distribution
    if (batteryChartInstance) batteryChartInstance.destroy();

    batteryChartInstance = new Chart(
        document.getElementById("batteryChart"),
        {
            type: "doughnut",
            data: {
                labels: Object.keys(batteryData),
                datasets: [{
                    data: Object.values(batteryData)
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false
            }
        }
    );

    // EV Market Growth
    const sortedYears = Object.keys(yearData).sort(
        (a, b) => Number(a) - Number(b)
    );

    if (yearChartInstance) yearChartInstance.destroy();

    yearChartInstance = new Chart(
        document.getElementById("yearChart"),
        {
            type: "line",
            data: {
                labels: sortedYears,
                datasets: [{
                  label: "Total Annual EV Sales",
                    data: sortedYears.map(year => yearData[year]),
                    tension: 0.3
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false
            }
        }
    );

    // Vehicles by Region
    if (regionChartInstance) regionChartInstance.destroy();

    regionChartInstance = new Chart(
        document.getElementById("regionChart"),
        {
            type: "bar",
            data: {
                labels: Object.keys(regionData),
                datasets: [{
                    label: "Number of Vehicles",
                    data: Object.values(regionData)
                }]
            },
            options: {
                indexAxis: "y",
                responsive: true,
                maintainAspectRatio: false
            }
        }
    );

    console.log("Dashboard updated:", filteredData.length);
}


    // Update dashboard whenever a filter changes
    [category, battery, region, year].forEach(dropdown => {
        dropdown.addEventListener("change", updateDashboard);
    });

    // Initial dashboard display
    updateDashboard();
}

// Load Interactive EV Story

const loadStoryButton = document.getElementById("loadStoryButton");
const storyContainer = document.getElementById("storyContainer");

loadStoryButton.addEventListener("click", function() {

    // Display our new interactive Story
    storyContainer.style.display = "block";

    // Hide the Explore Story button
    loadStoryButton.style.display = "none";

});


// Initialize Interactive EV Story
function initializeStory() {

    // Populate Story filters
    populateDropdown("storyYear", "model_year");
    populateDropdown("storyRegion", "market_region");
    populateDropdown("storyCategory", "category");
    populateDropdown("storyBattery", "battery_type");

    console.log("Story filters populated successfully!");

    // Get vehicles based on Story filters
    function getStoryFilteredVehicles() {

        const selectedYear = document.getElementById("storyYear").value;
        const selectedRegion = document.getElementById("storyRegion").value;
        const selectedCategory = document.getElementById("storyCategory").value;
        const selectedBattery = document.getElementById("storyBattery").value;

        return vehicles.filter(vehicle => {

            return (
                (selectedYear === "All" || vehicle.model_year === selectedYear) &&
                (selectedRegion === "All" || vehicle.market_region === selectedRegion) &&
                (selectedCategory === "All" || vehicle.category === selectedCategory) &&
                (selectedBattery === "All" || vehicle.battery_type === selectedBattery)
            );

        });

    }

    // Calculate and display Overview KPIs
    function updateStoryKPIs(data) {

        // Total EV records
        document.getElementById("storyTotalVehicles").textContent =
            data.length.toLocaleString("en-US");

        // Total annual sales
        const totalSales = data.reduce((sum, vehicle) => {
            return sum + (Number(vehicle.annual_sales_units) || 0);
        }, 0);

        document.getElementById("storyTotalSales").textContent =
            totalSales.toLocaleString("en-US");

        // Average driving range
        const validRanges = data
            .map(vehicle => Number(vehicle.range_km))
            .filter(value => Number.isFinite(value) && value > 0);

        const averageRange = validRanges.length
            ? validRanges.reduce((sum, value) => sum + value, 0) / validRanges.length
            : 0;

        document.getElementById("storyAverageRange").textContent =
            averageRange.toFixed(1) + " km";

        // Average customer rating
        const validRatings = data
            .map(vehicle => Number(vehicle.customer_rating))
            .filter(value => Number.isFinite(value) && value > 0);

        const averageRating = validRatings.length
            ? validRatings.reduce((sum, value) => sum + value, 0) / validRatings.length
            : 0;

        document.getElementById("storyAverageRating").textContent =
            averageRating.toFixed(2) + " / 5";

    }
    // ========================================
// OVERVIEW INSIGHTS
// ========================================

function updateOverviewInsights(data) {

    const insightsContainer = document.getElementById("overviewInsights");

    // Count battery technologies
    const batteryCounts = {};

    data.forEach(vehicle => {
        const battery = vehicle.battery_type;

        if (battery) {
            batteryCounts[battery] = (batteryCounts[battery] || 0) + 1;
        }
    });

    const mostCommonBattery = Object.entries(batteryCounts)
        .sort((a, b) => b[1] - a[1])[0];

    // Calculate average driving range
    const validRanges = data
        .map(vehicle => Number(vehicle.range_km))
        .filter(value => Number.isFinite(value) && value > 0);

    const averageRange = validRanges.length
        ? validRanges.reduce((sum, value) => sum + value, 0) / validRanges.length
        : 0;

    // Calculate average customer rating
    const validRatings = data
        .map(vehicle => Number(vehicle.customer_rating))
        .filter(value => Number.isFinite(value) && value > 0 && value <= 5);

    const averageRating = validRatings.length
        ? validRatings.reduce((sum, value) => sum + value, 0) / validRatings.length
        : 0;

    // Display insight cards
    insightsContainer.innerHTML = `
        <li>
            <strong>Total EV Records</strong><br>
            The selected dataset contains ${data.length.toLocaleString("en-US")} EV records.
        </li>

        <li>
            <strong>Leading Battery Technology</strong><br>
            ${mostCommonBattery
                ? `${mostCommonBattery[0]} is the most common battery type, with ${mostCommonBattery[1].toLocaleString("en-US")} records.`
                : "No battery information available."}
        </li>

        <li>
            <strong>Average Driving Range</strong><br>
            EVs have an average driving range of ${averageRange.toFixed(1)} km.
        </li>

        <li>
            <strong>Customer Satisfaction</strong><br>
            The average customer rating is ${averageRating.toFixed(2)} out of 5.
        </li>
    `;
}


    // Create Overview Chart
    let storyOverviewChartInstance;

    function updateStoryOverviewChart(data) {

        const batteryCounts = {};

        data.forEach(vehicle => {

            const battery = vehicle.battery_type;

            if (battery) {
                batteryCounts[battery] = (batteryCounts[battery] || 0) + 1;
            }

        });

        const labels = Object.keys(batteryCounts);
        const values = Object.values(batteryCounts);

        const ctx = document.getElementById("storyOverviewChart");

        if (storyOverviewChartInstance) {
            storyOverviewChartInstance.destroy();
        }

        storyOverviewChartInstance = new Chart(ctx, {
            type: "doughnut",

            data: {
                labels: labels,
                datasets: [{
                    label: "EV Records",
                    data: values
                }]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: "bottom"
                    },
                    title: {
                        display: true,
                        text: "EV Distribution by Battery Technology"
                    }
                }
            }
        });

    }




    // ========================================
    // 6. MARKET GROWTH CHART
    // ========================================

    let storyGrowthChartInstance;

    function updateStoryGrowthChart(data) {

        const yearlySales = {};

        data.forEach(vehicle => {

            const year = vehicle.model_year;
            const sales = Number(vehicle.annual_sales_units) || 0;

            if (year) {
                yearlySales[year] = (yearlySales[year] || 0) + sales;
            }

        });

        const sortedYears = Object.keys(yearlySales).sort();

        const salesValues = sortedYears.map(year => yearlySales[year]);

        const ctx = document.getElementById("storyGrowthChart");

        if (storyGrowthChartInstance) {
            storyGrowthChartInstance.destroy();
        }

        storyGrowthChartInstance = new Chart(ctx, {

            type: "line",

            data: {
                labels: sortedYears,
                datasets: [{
                    label: "Total Annual EV Sales",
                    data: salesValues,
                    tension: 0.3,
                    fill: true
                }]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,

                plugins: {
                    legend: {
                        position: "bottom"
                    },
                    title: {
                        display: true,
                        text: "Annual EV Market Sales Trend"
                    }
                },

                scales: {
                    y: {
                        beginAtZero: true
                    }
                }

            }

        });

    }


    // ========================================
// MARKET GROWTH INSIGHTS
// ========================================

function updateGrowthInsights(data) {

    const insightsContainer = document.getElementById("growthInsights");

    let yearlySales = {};

    data.forEach(vehicle => {

        const year = vehicle.model_year;
        const sales = Number(vehicle.annual_sales_units) || 0;

        if (year && sales > 0) {
            yearlySales[year] = (yearlySales[year] || 0) + sales;
        }

    });

    const years = Object.keys(yearlySales);

    if (years.length === 0) {
        insightsContainer.innerHTML = "<li>No market growth data available.</li>";
        return;
    }

    const sortedYears = years.sort((a, b) => Number(a) - Number(b));

    const highestYear = sortedYears.reduce((a, b) =>
        yearlySales[a] > yearlySales[b] ? a : b
    );

    const lowestYear = sortedYears.reduce((a, b) =>
        yearlySales[a] < yearlySales[b] ? a : b
    );

    const totalSales = Object.values(yearlySales)
        .reduce((sum, sales) => sum + sales, 0);

    insightsContainer.innerHTML = `
        <li>
            <strong>Highest Sales Year</strong><br>
            ${highestYear} recorded ${yearlySales[highestYear].toLocaleString("en-US")} EV sales.
        </li>

        <li>
            <strong>Lowest Sales Year</strong><br>
            ${lowestYear} recorded ${yearlySales[lowestYear].toLocaleString("en-US")} EV sales.
        </li>

        <li>
            <strong>Total Annual Sales</strong><br>
            The selected data represents ${totalSales.toLocaleString("en-US")} total annual EV sales.
        </li>

        <li>
            <strong>Years Analysed</strong><br>
            The analysis covers ${years.length} different model years.
        </li>
    `;
}

        // ========================================
// TOP 10 EV BRANDS CHART
// ========================================

function updateStoryBrandsChart(data) {

    const brandSales = {};

    data.forEach(vehicle => {
        const brand = vehicle.manufacturer;
        const sales = Number(vehicle.annual_sales_units) || 0;

        if (brand) {
            if (!brandSales[brand]) {
                brandSales[brand] = 0;
            }

            brandSales[brand] += sales;
        }
    });

    const topBrands = Object.entries(brandSales)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10);

    const brandNames = topBrands.map(item => item[0]);
    const salesValues = topBrands.map(item => item[1]);

    const canvas = document.getElementById("storyBrandsChart");

    if (window.storyBrandsChartInstance) {
        window.storyBrandsChartInstance.destroy();
    }

    window.storyBrandsChartInstance = new Chart(canvas, {
        type: "bar",

        data: {
            labels: brandNames,

            datasets: [{
                label: "Total Annual Sales",
                data: salesValues
            }]
        },

        options: {
            indexAxis: "y",

            responsive: true,

            plugins: {
                legend: {
                    display: false
                },

                title: {
                    display: true,
                    text: "Top 10 EV Manufacturers by Sales"
                }
            },

            scales: {
                x: {
                    beginAtZero: true
                }
            }
        }
    });
}

// ========================================
// LEADING MANUFACTURER INSIGHTS
// ========================================

function updateBrandsInsights(data) {

    const insightsContainer = document.getElementById("brandsInsights");

    let manufacturerSales = {};

    data.forEach(vehicle => {

        const manufacturer = vehicle.manufacturer;
        const sales = Number(vehicle.annual_sales_units) || 0;

        if (manufacturer && sales > 0) {
            manufacturerSales[manufacturer] =
                (manufacturerSales[manufacturer] || 0) + sales;
        }

    });

    const manufacturers = Object.entries(manufacturerSales)
        .sort((a, b) => b[1] - a[1]);

    if (manufacturers.length === 0) {
        insightsContainer.innerHTML =
            "<li>No manufacturer data available.</li>";
        return;
    }

    const topManufacturer = manufacturers[0];

    const topThreeSales = manufacturers
        .slice(0, 3)
        .reduce((sum, item) => sum + item[1], 0);

    const totalSales = manufacturers
        .reduce((sum, item) => sum + item[1], 0);

    const marketShare = (topManufacturer[1] / totalSales) * 100;

    insightsContainer.innerHTML = `

        <li>
            <strong>Top Manufacturer</strong><br>
            ${topManufacturer[0]} leads with
            ${topManufacturer[1].toLocaleString("en-US")} annual sales.
        </li>

        <li>
            <strong>Top 3 Manufacturers</strong><br>
            The three leading manufacturers account for
            ${topThreeSales.toLocaleString("en-US")} annual sales.
        </li>

        <li>
            <strong>Leading Manufacturer's Share</strong><br>
            ${topManufacturer[0]} represents
            ${marketShare.toFixed(2)}% of the selected manufacturers' sales.
        </li>

        <li>
            <strong>Manufacturers Analysed</strong><br>
            ${manufacturers.length} manufacturers are included in this analysis.
        </li>

    `;
}

// ========================================
// BATTERY TECHNOLOGY CHART
// ========================================

let storyBatteryChartInstance;

function updateStoryBatteryChart(data) {

    const batteryCounts = {};

    data.forEach(vehicle => {

        const battery = vehicle.battery_type;

        if (battery) {
            batteryCounts[battery] = (batteryCounts[battery] || 0) + 1;
        }

    });

    const batteryNames = Object.keys(batteryCounts);
    const batteryValues = Object.values(batteryCounts);

    const canvas = document.getElementById("storyBatteryChart");

    if (storyBatteryChartInstance) {
        storyBatteryChartInstance.destroy();
    }

    storyBatteryChartInstance = new Chart(canvas, {

        type: "bar",

        data: {
            labels: batteryNames,

            datasets: [{
                label: "Number of EV Records",
                data: batteryValues
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    display: false
                },

                title: {
                    display: true,
                    text: "EV Distribution by Battery Technology"
                }
            },

            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }

    });

}


// ========================================
// BATTERY TECHNOLOGY INSIGHTS
// ========================================

function updateBatteryInsights(data) {

    const insightsContainer = document.getElementById("batteryInsights");

    let batteryCounts = {};

    data.forEach(vehicle => {

        const battery = vehicle.battery_type;

        if (battery) {
            batteryCounts[battery] = (batteryCounts[battery] || 0) + 1;
        }

    });

    const batteries = Object.entries(batteryCounts)
        .sort((a, b) => b[1] - a[1]);

    if (batteries.length === 0) {
        insightsContainer.innerHTML =
            "<li>No battery technology data available.</li>";
        return;
    }

    const mostPopular = batteries[0];
    const leastPopular = batteries[batteries.length - 1];

    const totalRecords = batteries.reduce(
        (sum, item) => sum + item[1], 0
    );

    const dominantShare = (mostPopular[1] / totalRecords) * 100;

    insightsContainer.innerHTML = `

        <li>
            <strong>Most Popular Battery</strong><br>
            ${mostPopular[0]} leads with ${mostPopular[1].toLocaleString("en-US")} EV records.
        </li>

        <li>
            <strong>Least Popular Battery</strong><br>
            ${leastPopular[0]} has ${leastPopular[1].toLocaleString("en-US")} EV records.
        </li>

        <li>
            <strong>Battery Types Available</strong><br>
            ${batteries.length} different battery technologies are represented.
        </li>

        <li>
            <strong>Dominant Battery Share</strong><br>
            ${mostPopular[0]} accounts for ${dominantShare.toFixed(2)}% of the selected EV records.
        </li>

    `;
}

// ========================================
// DRIVING RANGE CHART
// ========================================

let storyRangeChartInstance;

function updateStoryRangeChart(data) {

    const categoryRanges = {};

    data.forEach(vehicle => {

        const category = vehicle.category;
        const range = Number(vehicle.range_km);

        if (category && Number.isFinite(range) && range > 0) {

            if (!categoryRanges[category]) {
                categoryRanges[category] = {
                    total: 0,
                    count: 0
                };
            }

            categoryRanges[category].total += range;
            categoryRanges[category].count++;

        }

    });

    const categories = Object.keys(categoryRanges);

    const averageRanges = categories.map(category => {

        return (
            categoryRanges[category].total /
            categoryRanges[category].count
        ).toFixed(1);

    });

    const canvas = document.getElementById("storyRangeChart");

    if (storyRangeChartInstance) {
        storyRangeChartInstance.destroy();
    }

    storyRangeChartInstance = new Chart(canvas, {

        type: "bar",

        data: {
            labels: categories,

            datasets: [{
                label: "Average Driving Range (km)",
                data: averageRanges
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    display: false
                },

                title: {
                    display: true,
                    text: "Average Driving Range by EV Category"
                }
            },

            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }

    });

}

// ========================================
// DRIVING RANGE INSIGHTS
// ========================================

function updateRangeInsights(data) {

    const insightsContainer = document.getElementById("rangeInsights");

    let categoryRanges = {};
    let totalRange = 0;
    let validCount = 0;

    data.forEach(vehicle => {

        const category = vehicle.category;
        const range = Number(vehicle.range_km);

        if (category && Number.isFinite(range) && range > 0) {

            if (!categoryRanges[category]) {
                categoryRanges[category] = {
                    total: 0,
                    count: 0
                };
            }

            categoryRanges[category].total += range;
            categoryRanges[category].count++;

            totalRange += range;
            validCount++;
        }

    });

    const categories = Object.entries(categoryRanges).map(([name, values]) => ({
        name: name,
        average: values.total / values.count
    }));

    if (categories.length === 0 || validCount === 0) {
        insightsContainer.innerHTML =
            "<li>No driving range data available.</li>";
        return;
    }

    categories.sort((a, b) => b.average - a.average);

    const highest = categories[0];
    const lowest = categories[categories.length - 1];

    const overallAverage = totalRange / validCount;
    const rangeDifference = highest.average - lowest.average;

    insightsContainer.innerHTML = `

        <li>
            <strong>Highest Average Range</strong><br>
            ${highest.name} leads with an average range of
            ${highest.average.toFixed(1)} km.
        </li>

        <li>
            <strong>Lowest Average Range</strong><br>
            ${lowest.name} has an average range of
            ${lowest.average.toFixed(1)} km.
        </li>

        <li>
            <strong>Overall Average Range</strong><br>
            The average driving range across selected EV records is
            ${overallAverage.toFixed(1)} km.
        </li>

        <li>
            <strong>Range Difference</strong><br>
            There is a difference of
            ${rangeDifference.toFixed(1)} km between the highest and lowest category averages.
        </li>

    `;
}
// ========================================
// CUSTOMER SATISFACTION CHART
// ========================================

let storySatisfactionChartInstance;

function updateStorySatisfactionChart(data) {

    const brandRatings = {};

    data.forEach(vehicle => {

        const brand = vehicle.manufacturer;
        const rating = Number(vehicle.customer_rating);

        if (brand && Number.isFinite(rating) && rating > 0 && rating <= 5) {

            if (!brandRatings[brand]) {
                brandRatings[brand] = {
                    total: 0,
                    count: 0
                };
            }

            brandRatings[brand].total += rating;
            brandRatings[brand].count++;

        }

    });

    const topBrands = Object.entries(brandRatings)
        .map(([brand, values]) => ({
            brand: brand,
            average: values.total / values.count
        }))
        .sort((a, b) => b.average - a.average)
        .slice(0, 10);

    const brandNames = topBrands.map(item => item.brand);

    const averageRatings = topBrands.map(item =>
        Number(item.average.toFixed(2))
    );

    const canvas = document.getElementById("storySatisfactionChart");

    if (storySatisfactionChartInstance) {
        storySatisfactionChartInstance.destroy();
    }

    storySatisfactionChartInstance = new Chart(canvas, {

        type: "bar",

        data: {
            labels: brandNames,

            datasets: [{
                label: "Average Customer Rating",
                data: averageRatings
            }]
        },

        options: {
            indexAxis: "y",

            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    display: false
                },

                title: {
                    display: true,
                    text: "Top 10 EV Brands by Customer Rating"
                }
            },

            scales: {
                x: {
                    min: 0,
                    max: 5
                }
            }
        }

    });

}


// ========================================
// CUSTOMER SATISFACTION INSIGHTS
// ========================================

function updateSatisfactionInsights(data) {

    const insightsContainer = document.getElementById("satisfactionInsights");

    let manufacturerRatings = {};
    let totalRating = 0;
    let validCount = 0;

    data.forEach(vehicle => {

        const manufacturer = vehicle.manufacturer;
        const rating = Number(vehicle.customer_rating);

        if (
            manufacturer &&
            Number.isFinite(rating) &&
            rating >= 1 &&
            rating <= 5
        ) {

            if (!manufacturerRatings[manufacturer]) {
                manufacturerRatings[manufacturer] = {
                    total: 0,
                    count: 0
                };
            }

            manufacturerRatings[manufacturer].total += rating;
            manufacturerRatings[manufacturer].count++;

            totalRating += rating;
            validCount++;
        }

    });

    const manufacturers = Object.entries(manufacturerRatings).map(
        ([name, values]) => ({
            name: name,
            average: values.total / values.count
        })
    );

    if (manufacturers.length === 0 || validCount === 0) {
        insightsContainer.innerHTML =
            "<li>No customer satisfaction data available.</li>";
        return;
    }

    manufacturers.sort((a, b) => b.average - a.average);

    const highest = manufacturers[0];
    const lowest = manufacturers[manufacturers.length - 1];

    const overallAverage = totalRating / validCount;

    insightsContainer.innerHTML = `

        <li>
            <strong>Highest Rated Manufacturer</strong><br>
            ${highest.name} leads with an average rating of
            ${highest.average.toFixed(2)} / 5.
        </li>

        <li>
            <strong>Lowest Rated Manufacturer</strong><br>
            ${lowest.name} has an average rating of
            ${lowest.average.toFixed(2)} / 5.
        </li>

        <li>
            <strong>Overall Customer Rating</strong><br>
            The average customer rating across selected EV records is
            ${overallAverage.toFixed(2)} / 5.
        </li>

        <li>
            <strong>Manufacturers Rated</strong><br>
            ${manufacturers.length} manufacturers have valid customer ratings.
        </li>

    `;

    // Update Final Market Conclusion

const conclusion = document.getElementById("storyConclusion");

conclusion.innerHTML = `
    Based on the selected EV records, ${highest.name} achieved
    the highest customer satisfaction rating of ${highest.average.toFixed(2)} / 5,
    while ${lowest.name} recorded the lowest average rating of
    ${lowest.average.toFixed(2)} / 5.

    The overall customer rating stands at ${overallAverage.toFixed(2)} / 5,
    across ${manufacturers.length} manufacturers.

    This indicates that customer satisfaction remains an important
    performance indicator when comparing electric vehicle manufacturers.
`;
}

    // Check initial filtered records
    console.log("Story filtered records:", getStoryFilteredVehicles().length);
        // Display initial Overview KPIs
    updateStoryKPIs(getStoryFilteredVehicles());
        updateStoryOverviewChart(getStoryFilteredVehicles());
        updateOverviewInsights(getStoryFilteredVehicles());
        updateStoryGrowthChart(getStoryFilteredVehicles());
        updateGrowthInsights(getStoryFilteredVehicles());
        updateStoryBrandsChart(getStoryFilteredVehicles());
        updateBrandsInsights(getStoryFilteredVehicles());
        updateStoryBatteryChart(getStoryFilteredVehicles());
        updateBatteryInsights(getStoryFilteredVehicles());
        updateStoryRangeChart(getStoryFilteredVehicles());
        updateRangeInsights(getStoryFilteredVehicles());
        updateStorySatisfactionChart(getStoryFilteredVehicles());
        updateSatisfactionInsights(getStoryFilteredVehicles());

    // Update Story when any filter changes
    ["storyYear", "storyRegion", "storyCategory", "storyBattery"].forEach(id => {

        document.getElementById(id).addEventListener("change", function() {

            const filteredData = getStoryFilteredVehicles();
            updateStoryKPIs(filteredData);
            updateStoryOverviewChart(filteredData);
            updateStoryGrowthChart(filteredData);
            updateGrowthInsights(filteredData);
            updateOverviewInsights(filteredData);
            updateStoryBrandsChart(filteredData);
            updateBrandsInsights(filteredData);
            updateStoryBatteryChart(filteredData);
            updateBatteryInsights(filteredData);
            updateStoryRangeChart(filteredData);
            updateRangeInsights(filteredData);
            updateStorySatisfactionChart(filteredData);
            updateSatisfactionInsights(filteredData);


            console.log("Story updated:", filteredData.length, "records");

        });

    });




        // ========================================
    // STORY TAB NAVIGATION
    // ========================================

    const storyTabs = document.querySelectorAll(".story-tab");

    storyTabs.forEach(tab => {

        tab.addEventListener("click", function() {

            const selectedStory = this.dataset.story;

            // Hide all Story sections
            document.querySelectorAll("#storyMain > div").forEach(section => {
                section.style.display = "none";
            });

            // Show selected Story section
            document.getElementById(selectedStory + "Story").style.display = "block";

            // Update active tab styling
            storyTabs.forEach(button => {
                button.classList.remove("active");
            });

            this.classList.add("active");

        });

    });

}


 // EV AI Chatbot
const chatForm = document.getElementById("chatForm");
const chatInput = document.getElementById("chatInput");
const chatMessages = document.getElementById("chatMessages");

chatForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const message = chatInput.value.trim();

    if (message === "") return;

    // Display user's question
    const userMessage = document.createElement("div");
    userMessage.className = "user-message";
    userMessage.textContent = message;
    chatMessages.appendChild(userMessage);

    chatInput.value = "";

    // Show loading message
    const loadingMessage = document.createElement("div");
    loadingMessage.className = "bot-message";
    loadingMessage.textContent = "Thinking...";
    chatMessages.appendChild(loadingMessage);

    chatMessages.scrollTop = chatMessages.scrollHeight;

    try {

        // Check whether the user wants EV recommendations
        const isRecommendation = /recommend|suggest|best ev|which ev|find me an ev/i.test(message);

        let response;

        if (isRecommendation) {

            // Extract maximum budget from the question
            const budgetMatch = message.match(
                /(?:under|below|less than|max(?:imum)? budget(?: of)?|budget(?: of)?)[^\d]*\$?\s*([\d,]+)/i
            );

            // Extract minimum driving range
            const rangeMatch = message.match(
                /(?:above|over|at least|minimum range(?: of)?|range above)[^\d]*([\d,]+)/i
            );

            const maxBudget = budgetMatch
                ? Number(budgetMatch[1].replace(/,/g, ""))
                : Infinity;

            const minRange = rangeMatch
                ? Number(rangeMatch[1].replace(/,/g, ""))
                : 0;

            // Filter actual EV records
            const matchingVehicles = vehicles
                .filter(vehicle =>
                    Number(vehicle.price_usd) <= maxBudget &&
                    Number(vehicle.range_km) >= minRange
                )
                .sort((a, b) =>
                    Number(b.customer_rating || 0) -
                    Number(a.customer_rating || 0)
                )
                .slice(0, 30);

            if (matchingVehicles.length === 0) {

                loadingMessage.textContent =
                    "Sorry, no EVs match your specified requirements in our dataset.";

                return;
            }

            // Send matching records to recommendation API
            response = await fetch("https://ev-market-performance-insights-n6er.onrender.com/api/recommend", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    requirements: message,
                    vehicles: matchingVehicles.map(vehicle => ({
                        model_name: vehicle.model_name,
                        manufacturer: vehicle.manufacturer,
                        price_usd: vehicle.price_usd,
                        range_km: vehicle.range_km,
                        battery_capacity_kwh: vehicle.battery_capacity_kwh,
                        category: vehicle.category,
                        customer_rating: vehicle.customer_rating
                    }))
                })
            });

        } else {

            // Existing general chatbot API
            response = await fetch("https://ev-market-performance-insights-n6er.onrender.com/api/chat", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    message: message
                })
            });

        }
const data = await response.json();

let aiReply = data.reply || data.error || "No response received.";

aiReply = aiReply
    .replace(/^```(?:markdown|md|text)?\s*/i, "")
    .replace(/\s*```$/, "")
    .replace(/[ \t]{2,}/g, " ")
    .trim();

loadingMessage.innerHTML = DOMPurify.sanitize(
    marked.parse(aiReply)
);
    } catch (error) {

        loadingMessage.textContent =
            "Unable to connect to the AI assistant. Please try again.";

        console.error("Chatbot Error:", error);

    }

    chatMessages.scrollTop = chatMessages.scrollHeight;

});
