export const referenceConfig = [
    {
        typeId: '030521',
        endpoint: 'api/User',
        pageTitle: 'Пользователи',
        tableColumns: [
            { label: 'Фамилия', field: 'lastName', type: 'string', width: '20%' },
            { label: 'Имя', field: 'firstName', type: 'string', width: '20%' },
            { label: 'Должность', field: 'position.name', type: 'string', width: '40%' },
        ],
        formFields: [
            { label: 'Фамилия', field: 'lastName', type: 'text', visible: true },
            { label: 'Имя', field: 'firstName', type: 'text', visible: true },
            { label: 'Отчество', field: 'patronymic', type: 'text', visible: true },
            { label: 'Должность', field: 'positionId', type: 'dropdown', endpoint: 'api/Entities/Position/Filter', visible: true },
            { label: 'Пароль', field: 'password', type: 'text', visible: true },
            { label: 'userName', field: 'userName', type: 'text', visible: false },
            { label: 'email', field: 'email', type: 'text', visible: false },
            { label: 'isMailSend', field: 'isMailSend', type: 'boolean', visible: false },
        ],
    },
    {
        typeId: '2301356345',
        endpoint: 'api/Entities/Position',
        pageTitle: 'Должности',
        tableColumns: [
            { label: 'Код', field: 'code', type: 'string', width: '25%' },
            { label: 'Наименование', field: 'name', type: 'string', width: '25%' },
        ],
        formFields: [
            { label: 'Код', field: 'code', type: 'text', visible: true },
            { label: 'Наименование', field: 'name', type: 'text', visible: true },
        ],
    },
    {
        typeId: '915825',
        endpoint: 'api/Entities/MeasurementUnit',
        pageTitle: 'Единицы измерения',
        tableColumns: [
            { label: 'Код', field: 'code', type: 'string', width: '25%' },
            { label: 'Наименование', field: 'name', type: 'string', width: '25%' },
            { label: 'Короткое наименование', field: 'shortName', type: 'string', width: '25%' },
            { label: 'Коэффициент', field: 'coef', type: 'number', width: '25%' },
        ],
        formFields: [
            { label: 'Код', field: 'code', type: 'text', visible: true },
            { label: 'Наименование', field: 'name', type: 'text', visible: true },
            { label: 'Короткое наименование', field: 'shortName', type: 'text', visible: true },
            { label: 'Коэффициент', field: 'coef', type: 'text', visible: true },
        ],
    },
    {
        typeId: '495142',
        endpoint: 'api/Entities/ProductTarget',
        pageTitle: 'Назначение товара',
        tableColumns: [
            { label: 'Код', field: 'code', type: 'string', width: '10%' },
            { label: 'Наименование', field: 'name', type: 'string', width: '49%' },
            { label: 'Категория', field: 'productTargetCategory', type: 'string', width: '39%' },

        ],
        formFields: [
            { label: 'Код', field: 'code', type: 'text', visible: true },
            { label: 'Наименование', field: 'name', type: 'text', visible: true },
            { label: 'Категория', field: 'ProductTargetCategoryId', type: 'dropdown', endpoint: 'api/Entities/ProductTargetCategory/Filter', visible: true },
        ],
    },
    {
        typeId: '103825',
        endpoint: 'api/Entities/Storage',
        pageTitle: 'Грузы',
        tableColumns: [
            { label: 'Код', field: 'code', type: 'string', width: '33%' },
            { label: 'Наименование', field: 'cargoName', type: 'string', width: '33%' },
        ],
        formFields: [
            { label: 'Код', field: 'code', type: 'text', visible: true },
            { label: 'Наименование', field: 'cargoName', type: 'text', visible: true },
        ],
    },
    {
        typeId: '924684',
        endpoint: 'api/Entities/ProductTargetCategory',
        pageTitle: 'Категории назначений товаров',
        tableColumns: [
            { label: 'Код', field: 'code', type: 'string', width: '10%' },
            { label: 'Наименование', field: 'name', type: 'string', width: '49%' },
            { label: 'Краткое наименование', field: 'shortName', type: 'string', width: '49%' },
        ],
        formFields: [
            { label: 'Код', field: 'code', type: 'text', visible: true },
            { label: 'Наименование', field: 'name', type: 'text', visible: true },
            { label: 'Краткое наименование', field: 'shortName', type: 'text', visible: true },
        ],
    },

    {
        typeId: '174208',
        endpoint: 'api/Entities/MiningQuarry',
        pageTitle: 'Карьеры',
        tableColumns: [
            { label: 'Код', field: 'code', type: 'string', width: '49%' },
            { label: 'Наименование', field: 'name', type: 'string', width: '49%' },
        ],
        formFields: [
            { label: 'Код', field: 'code', type: 'text', visible: true },
            { label: 'Наименование', field: 'name', type: 'text', visible: true },
        ],
    },

    {
        typeId: '592034',
        endpoint: 'api/Entities/StorageArea',
        pageTitle: 'Хранилище',
        tableColumns: [
            { label: 'Код', field: 'code', type: 'string', width: '49%' },
            { label: 'Наименование', field: 'name', type: 'string', width: '49%' },
        ],
        formFields: [
            { label: 'Код', field: 'code', type: 'text', visible: true },
            { label: 'Наименование', field: 'name', type: 'text', visible: true },
        ],
    },

    {
        typeId: '193452',
        endpoint: 'api/Entities/DriverEmployee',
        pageTitle: 'Водители',
        employeeType: 1,
        tableColumns: [
            { label: 'Фамилия', field: 'surname', type: 'string', width: '25%' },
            { label: 'Имя', field: 'name', type: 'string', width: '25%' },
            { label: 'Отчество', field: 'patronymic', type: 'string', width: '25%' },
            { label: 'Статус', field: 'isFired', type: 'booleanStatus', width: '25%' },

        ],
        formFields: [
            { label: 'Фамилия', field: 'surname', type: 'text', visible: true },
            { label: 'Имя', field: 'name', type: 'text', visible: true },
            { label: 'Отчество', field: 'patronymic', type: 'text', visible: true },
            { label: 'Статус', field: 'isFired', type: 'dropdown', options: [{ id: false, name: 'Работает' }, { id: true, name: 'Уволен' }], visible: true },
        ],
    },
    {
        typeId: '193232',
        endpoint: 'api/Entities/DriverEmployee',
        pageTitle: 'Сотрудники',
        employeeType: 2,
        tableColumns: [
            { label: 'Фамилия', field: 'surname', type: 'string', width: '25%' },
            { label: 'Имя', field: 'name', type: 'string', width: '25%' },
            { label: 'Отчество', field: 'patronymic', type: 'string', width: '25%' },
            { label: 'Статус', field: 'isFired', type: 'booleanStatus', width: '25%' },

        ],
        formFields: [
            { label: 'Фамилия', field: 'surname', type: 'text', visible: true },
            { label: 'Имя', field: 'name', type: 'text', visible: true },
            { label: 'Отчество', field: 'patronymic', type: 'text', visible: true },
            { label: 'Статус', field: 'isFired', type: 'dropdown', options: [{ id: false, name: 'Работает' }, { id: true, name: 'Уволен' }], visible: true },
        ],
    },
];