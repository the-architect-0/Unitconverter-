const unitCategories = {
            weight: {
                name: "Weight / Mass",
                units: {
                    mg: { name: "Milligrams (mg)", factor: 0.000001 },
                    g: { name: "Grams (g)", factor: 0.001 },
                    kg: { name: "Kilograms (kg)", factor: 1 },
                    oz: { name: "Ounces (oz)", factor: 0.0283495 },
                    lb: { name: "Pounds (lb)", factor: 0.453592 },
                    ton: { name: "Tons", factor: 907.185 }
                },
                baseUnit: "kg"
            },
            length: {
                name: "Length / Distance",
                units: {
                    mm: { name: "Millimeters (mm)", factor: 0.001 },
                    cm: { name: "Centimeters (cm)", factor: 0.01 },
                    m: { name: "Meters (m)", factor: 1 },
                    km: { name: "Kilometers (km)", factor: 1000 },
                    in: { name: "Inches (in)", factor: 0.0254 },
                    ft: { name: "Feet (ft)", factor: 0.3048 },
                    yd: { name: "Yards (yd)", factor: 0.9144 },
                    mi: { name: "Miles (mi)", factor: 1609.34 }
                },
                baseUnit: "m"
            },
            volume: {
                name: "Volume",
                units: {
                    ml: { name: "Milliliters (mL)", factor: 0.001 },
                    l: { name: "Liters (L)", factor: 1 },
                    floz: { name: "Fluid Ounces (fl oz)", factor: 0.0295735 },
                    cup: { name: "Cups", factor: 0.236588 },
                    pint: { name: "Pints", factor: 0.473176 },
                    quart: { name: "Quarts", factor: 0.946353 },
                    gallon: { name: "Gallons", factor: 3.78541 }
                },
                baseUnit: "l"
            },
            temperature: {
                name: "Temperature",
                units: {
                    c: { name: "Celsius (°C)", factor: 1, offset: 0 },
                    f: { name: "Fahrenheit (°F)", factor: 5/9, offset: -32 },
                    k: { name: "Kelvin (K)", factor: 1, offset: -273.15 }
                },
                baseUnit: "c",
                isTemperature: true
            },
            digital: {
                name: "Digital Storage",
                units: {
                    bit: { name: "Bits", factor: 0.125 },
                    byte: { name: "Bytes", factor: 1 },
                    kb: { name: "Kilobytes (KB)", factor: 1024 },
                    mb: { name: "Megabytes (MB)", factor: 1048576 },
                    gb: { name: "Gigabytes (GB)", factor: 1073741824 },
                    tb: { name: "Terabytes (TB)", factor: 1099511627776 }
                },
                baseUnit: "byte"
            }
        };

        // DOM Elements
        const categorySelect = document.getElementById('category');
        const fromUnitSelect = document.getElementById('fromUnit');
        const toUnitSelect = document.getElementById('toUnit');
        const fromValueInput = document.getElementById('fromValue');
        const toValueInput = document.getElementById('toValue');
        const convertBtn = document.getElementById('convertBtn');
        const clearBtn = document.getElementById('clearBtn');
        const swapBtn = document.getElementById('swapBtn');
        const resultDisplay = document.getElementById('resultDisplay');
        const formulaDisplay = document.getElementById('formulaDisplay');
        const themeToggle = document.getElementById('themeToggle');
        const historyToggle = document.getElementById('historyToggle');
        const historyList = document.getElementById('historyList');
        const historyCard = document.getElementById('historyCard');
        const currentYearSpan = document.getElementById('currentYear');

        // State variables
        let conversionHistory = JSON.parse(localStorage.getItem('conversionHistory')) || [];
        let isDarkMode = localStorage.getItem('darkMode') === 'true';

        // Initialize the application
        function init() {
            // Set current year in footer
            currentYearSpan.textContent = new Date().getFullYear();
            
            // Set initial theme
            if (isDarkMode) {
                document.body.classList.add('dark-mode');
                themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
            }
            
            // Populate initial units
            populateUnits(categorySelect.value);
            
            // Set up event listeners
            setupEventListeners();
            
            // Load history
            renderHistory();
            
            // Update formula display
            updateFormulaDisplay();
        }

        // Set up all event listeners
        function setupEventListeners() {
            // Category change
            categorySelect.addEventListener('change', function() {
                populateUnits(this.value);
                clearResult();
                updateFormulaDisplay();
            });
            
            // Unit changes
            fromUnitSelect.addEventListener('change', function() {
                if (fromValueInput.value) convert();
                updateFormulaDisplay();
            });
            
            toUnitSelect.addEventListener('change', function() {
                if (fromValueInput.value) convert();
                updateFormulaDisplay();
            });
            
            // Input change (real-time conversion)
            fromValueInput.addEventListener('input', function() {
                if (this.value) {
                    convert();
                } else {
                    clearResult();
                }
            });
            
            // Convert button
            convertBtn.addEventListener('click', convert);
            
            // Clear button
            clearBtn.addEventListener('click', clearAll);
            
            // Swap button
            swapBtn.addEventListener('click', swapUnits);
            
            // Theme toggle
            themeToggle.addEventListener('click', toggleTheme);
            
            // History toggle
            historyToggle.addEventListener('click', toggleHistory);
        }

        // Populate unit dropdowns based on selected category
        function populateUnits(category) {
            // Clear current options
            fromUnitSelect.innerHTML = '';
            toUnitSelect.innerHTML = '';
            
            const units = unitCategories[category].units;
            const unitKeys = Object.keys(units);
            
            // Add options to both dropdowns
            unitKeys.forEach(unitKey => {
                const option1 = document.createElement('option');
                option1.value = unitKey;
                option1.textContent = units[unitKey].name;
                fromUnitSelect.appendChild(option1);
                
                const option2 = document.createElement('option');
                option2.value = unitKey;
                option2.textContent = units[unitKey].name;
                toUnitSelect.appendChild(option2);
            });
            
            // Set default selections
            const defaultFrom = unitKeys[0];
            const defaultTo = unitKeys[Math.min(1, unitKeys.length - 1)];
            
            fromUnitSelect.value = defaultFrom;
            toUnitSelect.value = defaultTo;
        }

        // Perform the conversion
        function convert() {
            const category = categorySelect.value;
            const fromUnit = fromUnitSelect.value;
            const toUnit = toUnitSelect.value;
            const inputValue = parseFloat(fromValueInput.value);
            
            // Validate input
            if (isNaN(inputValue)) {
                resultDisplay.textContent = "Please enter a valid number";
                return;
            }
            
            let result;
            
            // Special handling for temperature
            if (unitCategories[category].isTemperature) {
                result = convertTemperature(inputValue, fromUnit, toUnit);
            } else {
                // Standard conversion for other units
                result = convertStandard(inputValue, category, fromUnit, toUnit);
            }
            
            // Format the result
            const formattedResult = formatNumber(result);
            const formattedInput = formatNumber(inputValue);
            
            // Update result display
            toValueInput.value = formattedResult;
            resultDisplay.innerHTML = `
                ${formattedInput} <strong>${fromUnitSelect.selectedOptions[0].textContent.split(' ')[0]}</strong> 
                = 
                ${formattedResult} <strong>${toUnitSelect.selectedOptions[0].textContent.split(' ')[0]}</strong>
            `;
            
            // Add to history
            addToHistory(formattedInput, fromUnitSelect.selectedOptions[0].textContent, 
                         formattedResult, toUnitSelect.selectedOptions[0].textContent, 
                         category);
            
            // Update formula display
            updateFormulaDisplay();
        }

        // Convert standard units (weight, length, volume, digital)
        function convertStandard(value, category, fromUnit, toUnit) {
            const units = unitCategories[category].units;
            const baseUnit = unitCategories[category].baseUnit;
            
            // Convert to base unit first
            const valueInBase = value * units[fromUnit].factor;
            
            // Convert from base unit to target unit
            return valueInBase / units[toUnit].factor;
        }

        // Convert temperature units
        function convertTemperature(value, fromUnit, toUnit) {
            // Convert to Celsius first
            let celsius;
            
            switch(fromUnit) {
                case 'c':
                    celsius = value;
                    break;
                case 'f':
                    celsius = (value - 32) * 5/9;
                    break;
                case 'k':
                    celsius = value - 273.15;
                    break;
            }
            
            // Convert from Celsius to target unit
            switch(toUnit) {
                case 'c':
                    return celsius;
                case 'f':
                    return (celsius * 9/5) + 32;
                case 'k':
                    return celsius + 273.15;
                default:
                    return celsius;
            }
        }

        // Format number with appropriate decimal places
        function formatNumber(num) {
            // If number is very small, use scientific notation
            if (Math.abs(num) < 0.000001 && num !== 0) {
                return num.toExponential(6);
            }
            
            // Determine appropriate decimal places
            const absNum = Math.abs(num);
            let decimalPlaces;
            
            if (absNum >= 1000) {
                decimalPlaces = 2;
            } else if (absNum >= 100) {
                decimalPlaces = 3;
            } else if (absNum >= 10) {
                decimalPlaces = 4;
            } else if (absNum >= 1) {
                decimalPlaces = 5;
            } else if (absNum >= 0.1) {
                decimalPlaces = 6;
            } else {
                decimalPlaces = 8;
            }
            
            // Format with commas for thousands
            return parseFloat(num.toFixed(decimalPlaces)).toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: decimalPlaces
            });
        }

        // Swap the "from" and "to" units
        function swapUnits() {
            const fromUnit = fromUnitSelect.value;
            const fromValue = fromValueInput.value;
            
            fromUnitSelect.value = toUnitSelect.value;
            toUnitSelect.value = fromUnit;
            
            // Also swap values if there's a result
            if (toValueInput.value && fromValueInput.value) {
                fromValueInput.value = toValueInput.value;
                convert();
            } else if (toValueInput.value) {
                fromValueInput.value = toValueInput.value;
                toValueInput.value = '';
                resultDisplay.textContent = "Enter a value to convert";
            }
            
            updateFormulaDisplay();
        }

        // Clear all inputs and result
        function clearAll() {
            fromValueInput.value = '';
            toValueInput.value = '';
            resultDisplay.textContent = "Enter a value to convert";
            fromValueInput.focus();
        }

        // Clear just the result
        function clearResult() {
            toValueInput.value = '';
            resultDisplay.textContent = "Enter a value to convert";
        }

        // Update the formula display
        function updateFormulaDisplay() {
            const category = categorySelect.value;
            const fromUnit = fromUnitSelect.value;
            const toUnit = toUnitSelect.value;
            
            // For temperature, show the formula
            if (unitCategories[category].isTemperature) {
                if (fromUnit === 'c' && toUnit === 'f') {
                    formulaDisplay.textContent = "Formula: °F = (°C × 9/5) + 32";
                } else if (fromUnit === 'f' && toUnit === 'c') {
                    formulaDisplay.textContent = "Formula: °C = (°F - 32) × 5/9";
                } else if (fromUnit === 'c' && toUnit === 'k') {
                    formulaDisplay.textContent = "Formula: K = °C + 273.15";
                } else if (fromUnit === 'k' && toUnit === 'c') {
                    formulaDisplay.textContent = "Formula: °C = K - 273.15";
                } else if (fromUnit === 'f' && toUnit === 'k') {
                    formulaDisplay.textContent = "Formula: K = (°F - 32) × 5/9 + 273.15";
                } else if (fromUnit === 'k' && toUnit === 'f') {
                    formulaDisplay.textContent = "Formula: °F = (K - 273.15) × 9/5 + 32";
                } else {
                    formulaDisplay.textContent = "Same unit selected";
                }
                return;
            }
            
            // For other units, show the conversion factor
            const units = unitCategories[category].units;
            const fromFactor = units[fromUnit].factor;
            const toFactor = units[toUnit].factor;
            const conversionFactor = fromFactor / toFactor;
            
            if (fromUnit === toUnit) {
                formulaDisplay.textContent = "Same unit selected";
            } else {
                formulaDisplay.textContent = `1 ${fromUnit} = ${formatNumber(conversionFactor)} ${toUnit}`;
            }
        }

        // Add a conversion to history
        function addToHistory(fromValue, fromUnit, toValue, toUnit, category) {
            const historyItem = {
                id: Date.now(),
                timestamp: new Date().toLocaleTimeString(),
                date: new Date().toLocaleDateString(),
                category: category,
                fromValue: fromValue,
                fromUnit: fromUnit,
                toValue: toValue,
                toUnit: toUnit
            };
            
            // Add to beginning of array
            conversionHistory.unshift(historyItem);
            
            // Keep only last 10 items
            if (conversionHistory.length > 10) {
                conversionHistory = conversionHistory.slice(0, 10);
            }
            
            // Save to localStorage
            localStorage.setItem('conversionHistory', JSON.stringify(conversionHistory));
            
            // Update display
            renderHistory();
        }

        // Render the history list
        function renderHistory() {
            if (conversionHistory.length === 0) {
                historyList.innerHTML = '<li class="empty-history">No conversion history yet</li>';
                return;
            }
            
            historyList.innerHTML = '';
            
            conversionHistory.forEach(item => {
                const li = document.createElement('li');
                li.className = 'history-item';
                li.innerHTML = `
                    <div class="history-content">
                        <div><strong>${item.fromValue} ${item.fromUnit.split(' ')[0]}</strong> → ${item.toValue} ${item.toUnit.split(' ')[0]}</div>
                        <small>${unitCategories[item.category].name} • ${item.date} ${item.timestamp}</small>
                    </div>
                    <button class="history-action" data-id="${item.id}" title="Use this conversion">
                        <i class="fas fa-redo"></i>
                    </button>
                `;
                
                historyList.appendChild(li);
            });
            
            // Add event listeners to history action buttons
            document.querySelectorAll('.history-action').forEach(button => {
                button.addEventListener('click', function() {
                    const id = parseInt(this.getAttribute('data-id'));
                    useHistoryItem(id);
                });
            });
        }

        // Use a history item
        function useHistoryItem(id) {
            const item = conversionHistory.find(item => item.id === id);
            if (!item) return;
            
            // Set category
            categorySelect.value = item.category;
            populateUnits(item.category);
            
            // Set from unit and value
            const fromUnitKey = Object.keys(unitCategories[item.category].units).find(key => 
                unitCategories[item.category].units[key].name === item.fromUnit
            );
            
            const toUnitKey = Object.keys(unitCategories[item.category].units).find(key => 
                unitCategories[item.category].units[key].name === item.toUnit
            );
            
            if (fromUnitKey) fromUnitSelect.value = fromUnitKey;
            if (toUnitKey) toUnitSelect.value = toUnitKey;
            
            // Set value and convert
            fromValueInput.value = parseFloat(item.fromValue.replace(/,/g, ''));
            convert();
            
            // Scroll to top
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }

        // Toggle dark/light mode
        function toggleTheme() {
            isDarkMode = !isDarkMode;
            
            if (isDarkMode) {
                document.body.classList.add('dark-mode');
                themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
            } else {
                document.body.classList.remove('dark-mode');
                themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
            }
            
            localStorage.setItem('darkMode', isDarkMode);
        }

        // Toggle history visibility
        function toggleHistory() {
            historyCard.style.display = historyCard.style.display === 'none' ? 'block' : 'none';
        }

        // Initialize the app when DOM is loaded
        document.addEventListener('DOMContentLoaded', init);