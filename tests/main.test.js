const $ = require("jquery");
const { loadMain } = require("./loadMain");

const ranges = [
  "DEPARTAMENTOS",
  "PROVINCIAS",
  "DISTRITOS",
  "COLEGIOS"
];

function response(values) {
  return {
    json: jest.fn().mockResolvedValue({ values })
  };
}

function waitForAsyncWork() {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

function responseForRows(rowsByRange) {
  return (url) => {
    const range = ranges.find((name) => url.includes(`${name}!`));
    return Promise.resolve(response(rowsByRange[range] || []));
  };
}

describe("main.js", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test("initializes defaults, departments, and all sheet fetches on document ready", async () => {
    const rowsByRange = {
      DEPARTAMENTOS: [["1", "Lima"], ["2", "Cusco"]],
      PROVINCIAS: [["1", "Lima", "Lima"]],
      DISTRITOS: [["1", "Lima", "Miraflores"]],
      COLEGIOS: [["1", "Miraflores", "School", "school-1"]]
    };
    const { fetchMock } = loadMain({
      fetchImplementation: responseForRows(rowsByRange)
    });

    await waitForAsyncWork();
    await waitForAsyncWork();

    expect(document.getElementById("female").checked).toBe(true);
    expect(document.getElementById("4to").checked).toBe(true);
    expect(
      Array.from(document.querySelectorAll("#departments option")).map(
        (option) => [option.text, option.value]
      )
    ).toEqual([
      ["Lista desplegable", ""],
      ["Lima", "Lima"],
      ["Cusco", "Cusco"]
    ]);
    expect(fetchMock).toHaveBeenCalledTimes(4);
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual(
      expect.arrayContaining([
        expect.stringContaining("DEPARTAMENTOS!A2:Z100"),
        expect.stringContaining("PROVINCIAS!A2:Z200"),
        expect.stringContaining("DISTRITOS!A2:Z1800"),
        expect.stringContaining("COLEGIOS!A2:Z28600")
      ])
    );
  });

  test("getDepartments resolves values into departments", async () => {
    const rows = [["1", "Lima"]];
    const { context } = loadMain({
      fetchImplementation: responseForRows({ DEPARTAMENTOS: rows })
    });

    await context.getDepartments();

    expect(context.departments).toEqual(rows);
  });

  test("getProvinces resolves values used by fillProvinces", async () => {
    const rows = [
      ["1", "Lima", "Lima"],
      ["2", "Cusco", "Cusco"]
    ];
    const { context } = loadMain({
      fetchImplementation: responseForRows({ PROVINCIAS: rows })
    });

    context.getProvinces();
    await waitForAsyncWork();
    $("#departments").append(new Option("Lima", "Lima"));
    $("#departments").val("Lima");
    context.fillProvinces();

    expect(
      Array.from(document.querySelectorAll("#provinces option")).map(
        (option) => [option.text, option.value]
      )
    ).toEqual([
      ["Lista desplegable", ""],
      ["Lima", "Lima"]
    ]);
  });

  test("getDistricts resolves values used by fillDistricts", async () => {
    const rows = [
      ["1", "Lima", "Miraflores"],
      ["2", "Cusco", "Wanchaq"]
    ];
    const { context } = loadMain({
      fetchImplementation: responseForRows({ DISTRITOS: rows })
    });

    context.getDistricts();
    await waitForAsyncWork();
    $("#provinces").append(new Option("Lima", "Lima"));
    $("#provinces").val("Lima");
    context.fillDistricts();

    expect(
      Array.from(document.querySelectorAll("#districts option")).map(
        (option) => [option.text, option.value]
      )
    ).toEqual([
      ["Lista desplegable", ""],
      ["Miraflores", "Miraflores"]
    ]);
  });

  test("getSchools resolves values used by fillShools", async () => {
    const rows = [
      ["1", "Miraflores", "School A", "school-a"],
      ["2", "Wanchaq", "School B", "school-b"]
    ];
    const { context } = loadMain({
      fetchImplementation: responseForRows({ COLEGIOS: rows })
    });

    context.getSchools();
    await waitForAsyncWork();
    $("#districts").append(new Option("Miraflores", "Miraflores"));
    $("#districts").val("Miraflores");
    context.fillShools();

    expect(
      Array.from(document.querySelectorAll("#schools option")).map(
        (option) => [option.text, option.value]
      )
    ).toEqual([
      ["Lista desplegable", ""],
      ["School A", "school-a"]
    ]);
  });

  test.each([
    ["getDepartments", "DEPARTAMENTOS", "departments"],
    ["getProvinces", "PROVINCIAS", "provinces"],
    ["getDistricts", "DISTRITOS", "districts"],
    ["getSchools", "COLEGIOS", "schools"]
  ])(
    "%s catches a rejected fetch and logs without rejecting",
    async (getterName, range, stateName) => {
      const error = new Error(`${getterName} failed`);
      const consoleLog = jest.spyOn(console, "log").mockImplementation(() => {});
      const { context } = loadMain({
        fetchImplementation: (url) =>
          url.includes(`${range}!`)
            ? Promise.reject(error)
            : Promise.resolve(response([]))
      });

      await context[getterName]();
      await waitForAsyncWork();

      expect(consoleLog).toHaveBeenCalledWith(error);
      if (stateName === "departments") {
        expect(context.departments).toBeUndefined();
      } else {
        const selector = `#${stateName}`;
        expect(document.querySelectorAll(`${selector} option`)).toHaveLength(1);
      }
    }
  );

  test("fillDepartments adds values from item[1] and ignores undefined", () => {
    const { context } = loadMain();

    context.fillDepartments([["id-1", "Lima"], ["id-2", "Cusco"]]);
    expect(
      Array.from(document.querySelectorAll("#departments option")).map(
        (option) => [option.text, option.value]
      )
    ).toEqual([
      ["Lista desplegable", ""],
      ["Lima", "Lima"],
      ["Cusco", "Cusco"]
    ]);

    context.fillDepartments(undefined);
    expect(document.querySelectorAll("#departments option")).toHaveLength(3);
  });

  test("fillProvinces resets cascades and filters by department", async () => {
    const rows = [
      ["1", "Lima", "Lima"],
      ["2", "Cusco", "Cusco"],
      ["3", "Lima", "Callao"]
    ];
    const { context } = loadMain({
      fetchImplementation: responseForRows({ PROVINCIAS: rows })
    });
    context.getProvinces();
    await waitForAsyncWork();
    document.getElementById("departments").innerHTML =
      '<option value="Lima">Lima</option><option value="Missing">Missing</option>';
    $("#departments").val("Lima");
    document.getElementById("districts").innerHTML =
      '<option value="old-district">Old district</option>';
    document.getElementById("schools").innerHTML =
      '<option value="old-school">Old school</option>';

    context.fillProvinces();
    expect(
      Array.from(document.querySelectorAll("#provinces option")).map(
        (option) => [option.text, option.value]
      )
    ).toEqual([
      ["Lista desplegable", ""],
      ["Lima", "Lima"],
      ["Callao", "Callao"]
    ]);
    expect(document.querySelectorAll("#districts option")).toHaveLength(1);
    expect(document.querySelectorAll("#schools option")).toHaveLength(1);

    $("#departments").val("Missing");
    context.fillProvinces();
    expect(document.querySelectorAll("#provinces option")).toHaveLength(1);
  });

  test("fillDistricts resets districts and schools and filters by province", async () => {
    const rows = [
      ["1", "Lima", "Miraflores"],
      ["2", "Cusco", "Wanchaq"],
      ["3", "Lima", "San Isidro"]
    ];
    const { context } = loadMain({
      fetchImplementation: responseForRows({ DISTRITOS: rows })
    });
    context.getDistricts();
    await waitForAsyncWork();
    document.getElementById("provinces").innerHTML =
      '<option value="Lima">Lima</option><option value="Missing">Missing</option>';
    $("#provinces").val("Lima");
    document.getElementById("schools").innerHTML =
      '<option value="old-school">Old school</option>';

    context.fillDistricts();
    expect(
      Array.from(document.querySelectorAll("#districts option")).map(
        (option) => [option.text, option.value]
      )
    ).toEqual([
      ["Lista desplegable", ""],
      ["Miraflores", "Miraflores"],
      ["San Isidro", "San Isidro"]
    ]);
    expect(document.querySelectorAll("#schools option")).toHaveLength(1);

    $("#provinces").val("Missing");
    context.fillDistricts();
    expect(document.querySelectorAll("#districts option")).toHaveLength(1);
  });

  test("fillShools filters by district with school name text and id value", async () => {
    const rows = [
      ["1", "Miraflores", "School A", "school-a"],
      ["2", "Wanchaq", "School B", "school-b"],
      ["3", "Miraflores", "School C", "school-c"]
    ];
    const { context } = loadMain({
      fetchImplementation: responseForRows({ COLEGIOS: rows })
    });
    context.getSchools();
    await waitForAsyncWork();
    document.getElementById("districts").innerHTML =
      '<option value="Miraflores">Miraflores</option><option value="Missing">Missing</option>';
    $("#districts").val("Miraflores");
    document.getElementById("schools").innerHTML =
      '<option value="old-school">Old school</option>';

    context.fillShools();
    expect(
      Array.from(document.querySelectorAll("#schools option")).map(
        (option) => [option.text, option.value]
      )
    ).toEqual([
      ["Lista desplegable", ""],
      ["School A", "school-a"],
      ["School C", "school-c"]
    ]);

    $("#districts").val("Missing");
    context.fillShools();
    expect(document.querySelectorAll("#schools option")).toHaveLength(1);
  });

  test("cascade fillers tolerate sheet responses without a values array", async () => {
    const { context } = loadMain({
      fetchImplementation: () =>
        Promise.resolve({
          json: () => Promise.resolve({})
        })
    });
    await waitForAsyncWork();
    await waitForAsyncWork();

    document.getElementById("departments").innerHTML =
      '<option value="Lima">Lima</option>';
    document.getElementById("provinces").innerHTML =
      '<option value="Lima">Lima</option>';
    document.getElementById("districts").innerHTML =
      '<option value="Miraflores">Miraflores</option>';
    $("#departments").val("Lima");
    $("#provinces").val("Lima");
    $("#districts").val("Miraflores");

    context.fillProvinces();
    context.fillDistricts();
    context.fillShools();

    expect(document.querySelectorAll("#provinces option")).toHaveLength(1);
    expect(document.querySelectorAll("#districts option")).toHaveLength(1);
    expect(document.querySelectorAll("#schools option")).toHaveLength(1);
  });

  test("insertValue submits form fields and redirects to the thanks page", () => {
    const { context, ajaxMock, location } = loadMain();
    const fields = {
      lastNameTutor: "TutorLast",
      nameTutor: "TutorName",
      dniTutor: "12345678",
      cellphoneTutor: "987654321",
      lastNameStudent: "StudentLast",
      mothersLastNameStudent: "StudentMother",
      nameStudent: "StudentName",
      dniStudent: "87654321",
      sectionStudent: "A"
    };
    Object.entries(fields).forEach(([id, value]) => {
      document.getElementById(id).value = value;
    });
    document.getElementById("female").checked = true;
    document.getElementById("4to").checked = true;
    document.getElementById("departments").innerHTML =
      '<option value="Lima">Lima</option>';
    document.getElementById("provinces").innerHTML =
      '<option value="Lima">Lima</option>';
    document.getElementById("districts").innerHTML =
      '<option value="Miraflores">Miraflores</option>';
    document.getElementById("schools").innerHTML =
      '<option value="school-1">Colegio Central</option>';
    $("#departments").val("Lima");
    $("#provinces").val("Lima");
    $("#districts").val("Miraflores");
    $("#schools").val("school-1");
    const event = { preventDefault: jest.fn() };

    context.insertValue(event);

    expect(ajaxMock).toHaveBeenCalledTimes(1);
    expect(ajaxMock).toHaveBeenCalledWith(
      expect.objectContaining({
        crossDomain: true,
        method: "GET",
        dataType: "jsonp",
        url: expect.stringContaining("action=insert")
      })
    );
    const [{ url }] = ajaxMock.mock.calls[0];
    expect(url).toMatch(
      /^https:\/\/script\.google\.com\/macros\/s\/AKfycbwb7sMr9uweR-7d2jxzCYvXMtEBYDuwkG7UQiRlExNeKEttgpJg\/exec\?/
    );
    [
      "lastNameTutor=TutorLast",
      "nameTutor=TutorName",
      "dniTutor=12345678",
      "cellphoneTutor=987654321",
      "lastNameStudent=StudentLast",
      "mothersLastNameStudent=StudentMother",
      "nameStudent=StudentName",
      "dniStudent=87654321",
      "genderStudent=F",
      "gradeStudent=4",
      "sectionStudent=A",
      "department=Lima",
      "province=Lima",
      "district=Miraflores",
      "school=Colegio Central",
      "schoolId=school-1"
    ].forEach((value) => expect(url).toContain(value));
    expect(event.preventDefault).toHaveBeenCalledTimes(1);
    expect(location.href).toBe("/CRUD-Google-SpreadSheets/thanksPage.html");
  });
});
