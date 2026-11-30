const standardChoiceSubjects = [
    "Physical Sciences (NSC/IEB)",
    "Life Sciences (NSC/IEB)",
    "Information Technology / IT (NSC/IEB)",
    "Accounting (NSC/IEB)",
    "Business Studies (NSC/IEB)",
    "Economics (NSC/IEB)",
    "Geography (NSC/IEB)",
    "History (NSC/IEB)",
    "Computer Applications Technology / CAT (NSC/IEB)",
    "Engineering Graphics & Design / EGD (NSC/IEB)",
    "Visual Arts (NSC/IEB)",
    "Dramatic Arts (NSC/IEB)",
    "Music (NSC/IEB)",
    "Design (NSC/IEB)",
    "Dance Studies (NSC/IEB)",
    "Tourism (NSC/IEB)",
    "Consumer Studies (NSC/IEB)",
    "Hospitality Studies (NSC/IEB)",
    "Agricultural Sciences (NSC/IEB)",
    "Marine Sciences (NSC/IEB)",
    "Equine Studies (IEB)",
    "Sport and Exercise Science (IEB)",
    "Religion Studies (NSC/IEB)",
    "Technical Sciences (NSC)",
    "Civil Technology (NSC)",
    "Electrical Technology (NSC)",
    "Mechanical Technology (NSC)"
];

const allAdditionalSubjects = [
    "Further Studies Mathematics / AP Maths (IEB)",
    "Further Studies English / AP English (IEB)",
    "Further Studies Physics (IEB)",
    "Further Studies Afrikaans (IEB)",
    "Alpha Mathematics (NSC/IEB)",
    ...standardChoiceSubjects,
    "French Second Additional Language (NSC/IEB)",
    "German Second Additional Language (NSC/IEB)",
    "Mandarin Second Additional Language (NSC/IEB)",
    "Spanish Second Additional Language (NSC/IEB)",
    "Portuguese Second Additional Language (NSC/IEB)",
    "Latin Second Additional Language (IEB)",
    "isiZulu Second Additional Language (NSC/IEB)",
    "Afrikaans Second Additional Language (NSC/IEB)"
];

const choiceDropdowns = document.querySelectorAll('.choice-dropdown');
choiceDropdowns.forEach((dropdown, index) => {
    standardChoiceSubjects.forEach((sub, subIndex) => {
        const option = document.createElement('option');
        option.value = sub;
        option.textContent = sub;
        if (subIndex === index) option.selected = true;
        dropdown.appendChild(option);
    });
});


const extraContainer = document.getElementById('extra-subjects-container');
document.getElementById('add-extra-btn').addEventListener('click', function() {
    const row = document.createElement('div');
    row.className = 'subject-row extra-row';

    const select = document.createElement('select');
    select.className = 'subject-select extra-subject-name';
    allAdditionalSubjects.forEach(sub => {
        const option = document.createElement('option');
        option.value = sub;
        option.textContent = sub;
        select.appendChild(option);
    });

    const input = document.createElement('input');
    input.type = 'number';
    input.min = '0';
    input.max = '100';
    input.placeholder = 'Mark %';
    input.className = 'extra-subject-mark';
    input.required = true;

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'remove-btn';
    removeBtn.textContent = '✕';
    removeBtn.onclick = function() {
        row.remove();
    };

    row.appendChild(select);
    row.appendChild(input);
    row.appendChild(removeBtn);
    extraContainer.appendChild(row);
});

function getStandardLevel(percent) {
    if (percent >= 80) return 7;
    if (percent >= 70) return 6;
    if (percent >= 60) return 5;
    if (percent >= 50) return 4;
    if (percent >= 40) return 3;
    if (percent >= 30) return 2;
    return 1;
}

function getWitsPoints(percent, getsBonus) {
    if (percent >= 90) return getsBonus ? 10 : 8;
    if (percent >= 80) return getsBonus ? 9 : 7;
    if (percent >= 70) return 6;
    if (percent >= 60) return 5;
    if (percent >= 50) return 4;
    if (percent >= 40) return 3;
    return 0;
}

function getWitsLO(percent) {
    if (percent >= 60) return 4;
    if (percent >= 50) return 3;
    return 0;
}


document.getElementById('aps-form').addEventListener('submit', function(event) {
    event.preventDefault();

    const hlSubject = document.getElementById('hl-subject').value;
    const hl = Number(document.getElementById('hl').value);
    const falSubject = document.getElementById('fal-subject').value;
    const fal = Number(document.getElementById('fal').value);
    const mathType = document.getElementById('math-type').value;
    const math = Number(document.getElementById('math').value);
    const lo = Number(document.getElementById('lo').value);

    const chosenSubjects = [
        { name: document.getElementById('sub5-name').value, mark: Number(document.getElementById('sub5').value) },
        { name: document.getElementById('sub6-name').value, mark: Number(document.getElementById('sub6').value) },
        { name: document.getElementById('sub7-name').value, mark: Number(document.getElementById('sub7').value) }
    ];

    document.querySelectorAll('.extra-row').forEach(row => {
        chosenSubjects.push({
            name: row.querySelector('.extra-subject-name').value,
            mark: Number(row.querySelector('.extra-subject-mark').value)
        });
    });

    const standard20Credit = chosenSubjects.filter(
        s => !s.name.startsWith("Further Studies") && !s.name.startsWith("Alpha Mathematics")
    );
    const extraMarks = standard20Credit.map(s => s.mark);

    const allNonLO = [hl, fal, math, ...extraMarks];
    allNonLO.sort((a, b) => b - a);
    const top6 = allNonLO.slice(0, 6);

    const standardAPS = top6.reduce((sum, mark) => sum + getStandardLevel(mark), 0);
    const uctFPS = top6.reduce((sum, mark) => sum + mark, 0);

    const isEnglishHL = (hlSubject === 'English HL');
    const isEnglishFAL = (falSubject === 'English FAL');
    const englishMark = isEnglishHL ? hl : (isEnglishFAL ? fal : 0);
    const isCoreMath = (mathType === 'math');

    const physicsMatches = standard20Credit.filter(s => s.name.includes("Physical Sciences"));
    const physicsMark = physicsMatches.length > 0 ? Math.max(...physicsMatches.map(m => m.mark)) : null;

    const sortedChoiceMarks = [...extraMarks].sort((a, b) => b - a);
    const top3Choice = sortedChoiceMarks.slice(0, 3);

    const witsAPS = getWitsPoints(hl, isEnglishHL) +
                    getWitsPoints(fal, isEnglishFAL) +
                    getWitsPoints(math, isCoreMath) +
                    top3Choice.reduce((sum, m) => sum + getWitsPoints(m, false), 0) +
                    getWitsLO(lo);

    document.getElementById('standard-score').textContent = standardAPS + " / 42";
    document.getElementById('wits-score').textContent = witsAPS;
    document.getElementById('uct-score').textContent = uctFPS + " / 600";

               const universities = [
        {
            name: "University of the Witwatersrand (Wits)",
            scoreLabel: "Wits APS: " + witsAPS,
            degrees: [
                {
                    title: "BSc Actuarial Science",
                    status: () => {
                        const engPass = isEnglishHL ? hl >= 60 : fal >= 80;
                        return (witsAPS >= 42 && isCoreMath && math >= 80 && physicsMark !== null && physicsMark >= 80 && engPass) ? "pass" : "fail";
                    },
                    req: "Min Wits APS 42+ | Core Maths 80%+ | Physics 80%+ | English HL 60%+ (FAL 80%+)"
                },
                {
                    title: "BSc Engineering (Mechanical / Electrical / Civil)",
                    status: () => (witsAPS >= 42 && isCoreMath && math >= 70 && physicsMark !== null && physicsMark >= 70 && englishMark >= 60) ? "pass" : "fail",
                    req: "Min Wits APS 42+ | Core Maths 70%+ | Physical Sciences 70%+ | English 60%+"
                },
                {
                    title: "BCom Accounting / General",
                    status: () => (witsAPS >= 38 && isCoreMath && math >= 60 && englishMark >= 60) ? "pass" : "fail",
                    req: "Min Wits APS 38+ | Core Maths 60%+ | English 60%+"
                },
                {
                    title: "BSc Computer Science / Mathematical Sciences",
                    status: () => (witsAPS >= 40 && isCoreMath && math >= 70 && englishMark >= 60) ? "pass" : "fail",
                    req: "Min Wits APS 40+ | Core Maths 70%+ | English 60%+"
                }
            ]
        },
        {
            name: "University of Pretoria (UP)",
            scoreLabel: "UP APS: " + standardAPS + " / 42",
            degrees: [
                {
                    title: "BSc Actuarial and Financial Mathematics",
                    status: () => (standardAPS >= 36 && isCoreMath && math >= 80 && englishMark >= 60) ? "pass" : "fail",
                    req: "Min APS 36 | Core Maths 80%+ | English HL/FAL 60%+ (Physics not required)"
                },
                {
                    title: "BEng Engineering (All Branches)",
                    status: () => (standardAPS >= 35 && isCoreMath && math >= 70 && physicsMark !== null && physicsMark >= 70 && englishMark >= 60) ? "pass" : "fail",
                    req: "Min APS 35 | Core Maths 70%+ | Physical Sciences 70%+ | English 60%+"
                },
                {
                    title: "BCom Accounting Sciences (CA Stream)",
                    status: () => (standardAPS >= 34 && isCoreMath && math >= 70 && englishMark >= 60) ? "pass" : "fail",
                    req: "Min APS 34 | Core Maths 70%+ | English 60%+"
                },
                {
                    title: "BSc Mathematical Statistics / Data Science",
                    status: () => (standardAPS >= 32 && isCoreMath && math >= 70 && physicsMark !== null && physicsMark >= 60 && englishMark >= 60) ? "pass" : "fail",
                    req: "Min APS 32 | Core Maths 70%+ | Physical Sciences 60%+ | English 60%+"
                }
            ]
        },
        {
            name: "University of Johannesburg (UJ)",
            scoreLabel: "UJ APS: " + standardAPS + " / 42",
            degrees: [
                {
                    title: "BEng Mechanical / Electrical / Civil Engineering",
                    status: () => (standardAPS >= 32 && isCoreMath && math >= 65 && physicsMark !== null && physicsMark >= 65 && englishMark >= 60) ? "pass" : "fail",
                    req: "Min APS 32 | Core Maths 65%+ | Physical Sciences 65%+ | English 60%+"
                },
                {
                    title: "Bachelor of Accounting (CA Stream)",
                    status: () => (standardAPS >= 33 && isCoreMath && math >= 60 && englishMark >= 50) ? "pass" : "fail",
                    req: "Min APS 33 | Core Maths 60%+ | English 50%+"
                },
                {
                    title: "BSc Computer Science & Informatics",
                    status: () => (standardAPS >= 30 && isCoreMath && math >= 65 && englishMark >= 60) ? "pass" : "fail",
                    req: "Min APS 30 | Core Maths 65%+ | English 60%+"
                },
                {
                    title: "BA Humanities / Strategic Communication",
                    status: () => (standardAPS >= 26 && englishMark >= 60) ? "pass" : "fail",
                    req: "Min APS 26 | English 60%+ (Accepts Math Lit)"
                }
            ]
        },
        {
            name: "University of Cape Town (UCT)",
            scoreLabel: "UCT FPS: " + uctFPS + " / 600",
            degrees: [
                {
                    title: "BCom / BBusSc Actuarial Science",
                    status: () => {
                        if (!isCoreMath || math < 80 || englishMark < 70 || uctFPS < 460) return "fail";
                        if (uctFPS >= 520) return "guaranteed";
                        return "possible";
                    },
                    req: "Possible Band 460+ | Guaranteed 520+ | Core Maths 80%+ | English 70%+"
                },
                {
                    title: "BSc(Eng) Mechanical / Mechatronic / Electrical Engineering",
                    status: () => {
                        if (!isCoreMath || math < 80 || physicsMark === null || physicsMark < 75 || uctFPS < 440) return "fail";
                        if (uctFPS >= 490) return "guaranteed";
                        return "possible";
                    },
                    req: "Possible Band 440+ | Guaranteed 490+ | Core Maths 80%+ | Physics 75%+"
                },
                {
                    title: "BSc Computer Science (Science Faculty 800-pt FPS)",
                    status: () => {
                        const scienceFPS = uctFPS + (isCoreMath ? math : 0) + (physicsMark || 0);
                        if (!isCoreMath || math < 70 || physicsMark === null || physicsMark < 60 || scienceFPS < 550) return "fail";
                        if (scienceFPS >= 660) return "guaranteed";
                        return "possible";
                    },
                    req: "Science FPS (doubles Maths & Physics): 550+ Possible | 660+ Guaranteed"
                },
                {
                    title: "BCom Financial Accounting / Economics",
                    status: () => {
                        if (!isCoreMath || math < 65 || englishMark < 65 || uctFPS < 420) return "fail";
                        if (uctFPS >= 470) return "guaranteed";
                        return "possible";
                    },
                    req: "Possible Band 420+ | Guaranteed 470+ | Core Maths 65%+ | English 65%+"
                }
            ]
        }
    ];

    const breakdownContainer = document.getElementById('university-breakdown');
    let htmlOutput = "";

    universities.forEach(uni => {
        htmlOutput += `<div class="uni-card"><div class="uni-header"><h4>${uni.name}</h4><span class="uni-badge">${uni.scoreLabel}</span></div>`;
        uni.degrees.forEach(deg => {
            const result = deg.status();
            let badgeClass = 'status-fail';
            let badgeText = '❌ Does Not Qualify';

            if (result === 'guaranteed') {
                badgeClass = 'status-pass';
                badgeText = '✅ Guaranteed Admission';
            } else if (result === 'possible') {
                badgeClass = 'status-maybe';
                badgeText = '⚠️ Possible Admission';
            } else if (result === 'pass') {
                badgeClass = 'status-pass';
                badgeText = '✅ Meets Requirements';
            }

            htmlOutput += `<div class="degree-row"><div class="degree-info"><strong>${deg.title}</strong><span class="degree-reason">${deg.req}</span></div><span class="${badgeClass}">${badgeText}</span></div>`;
        });
        htmlOutput += `</div>`;
    });

    htmlOutput += `<p class="disclaimer-note">*Note: UCT publishes official Guaranteed and Possible admission FPS bands. For Wits, UP, and UJ, meeting minimum faculty requirements does not guarantee selection into competitive programmes.</p>`;

    breakdownContainer.innerHTML = htmlOutput;
    document.getElementById('results').classList.remove('hidden');

        htmlOutput += '<p class="disclaimer-note">*Note: UCT publishes official Guaranteed and Possible admission FPS bands. For Wits, UP, and UJ, meeting minimum faculty requirements does not guarantee selection into competitive programmes. Competitive degrees may also require National Benchmark Tests (NBTs) and depend on available space.</p>';

    breakdownContainer.innerHTML = htmlOutput;
        document.getElementById('results').classList.remove('hidden');
    document.getElementById('share-box').classList.remove('hidden');

    // Set up Copy & Share button text
    const shareText = `My SA University APS Results:\n• UP / UJ / Standard: ${standardAPS} / 42\n• Wits APS: ${witsAPS}\n• UCT FPS: ${uctFPS} / 600\nCalculate yours here: ${window.location.href}`;

    document.getElementById('share-btn').onclick = function() {
        navigator.clipboard.writeText(shareText).then(function() {
            document.getElementById('share-feedback').textContent = "✅ Copied to clipboard! Please share!.";
        });
    };
});





    