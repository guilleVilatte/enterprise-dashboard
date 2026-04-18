const COUNTRY = ['SPA', 'USA', 'UK', 'GER', 'MEX', 'JPN', 'AUS', 'RUS', 'ITA', 'FR', 'BRA', 'ARG', 'POR'];
const INDUSTRY = ['Real Estate', 'Logistics', 'Operations', 'Financial', 'IT', 'Hospitality', 'Legal'];
const POST_ACTION = ['uses Email Meter Teams to'];
const PRE_ACTION = ['Email Meter Teams helps'];
const USECASE = [
    'keep an eye on their team’s work-life balance',
    'monitor their company’s Support Mailbox',
    'monitor their company’s email SLAs',
    'improve staffing and team allocation',
    'give stakeholders visibility on their team’s performance',
    "make sure their employees aren't burning out",
    'create custom reports across clients and stakeholders',
    'import email data into their company’s BI tool',
    "monitor their Sales Team's performance",
    "understand their workforce's past performance",
    'be alerted of employee productivity changes',
    "track their team's progress",
    "measure and balance their team's workload",
    'bring visibility on how their team works',
    'gain insight on what their team is able to accomplish',
    'keep response times to a minimum',
    'make sure their team respond quickly',
    'get email alerts when their team is overloaded',
    'integrate email data into their CRM',
    'monitor their KPIs with Custom Metrics',
    'know the top performers in their team',
    "optimize their team's schedule",
    "spread their team's workload out fairly ",
    'get detailed reports on their productivity',
    'understand how their team is working remotely',
    'understand which clients take up most of their time',
    'ensure they answer clients in a timely manner'
];
const NAME = {
    'SPA': ['Daniel', 'Pablo', 'Adrian', 'Javier', 'Maria', 'Laura', 'Paula', 'Marta', 'Ana'],
    'USA': ['Daniel', 'Ryan', 'Mark', 'David', 'Lisa', 'Ashley', 'Emily', 'Amy', 'Emma', 'Malik', 'Jayden', 'Elijah', 'Cameron', 'Taylor', 'Imani', 'Aliyah', 'Kiara', 'Chloe', 'Wei'],
    'UK': ['Muhammad', 'Henry', 'Thomas', 'Alex', 'Amelia', 'Freya', 'Grace', 'Ava', 'Lily', 'Ramesh', 'Fatima', 'Jakub', 'Zofia'],
    'GER': ['Tobias', 'Jonas', 'Kristian', 'Sebastian', 'Julia', 'Anna', 'Katarina', 'Sara'],
    'MEX': ['Pedro', 'Carlos', 'Manuel', 'Luis', 'María', 'Elena', 'Rosa', 'Teresa', 'Luisa'],
    'JPN': ['Sakura', 'Hina', 'Yui', 'Hina', 'Hiroto', 'Ren', 'Riku', 'Shota', 'Yuma', 'Ryan', 'Amy'],
    'AUS': ['Leo', 'Lucas', 'James', 'Liam', 'Chloe', 'Sophie', 'Zoe', 'Mia', 'Amelia'],
    'RUS': ['Yana', 'Anya', 'Lena', 'Sonya', 'Alex', 'Ivan', 'Sergey', 'Nikita', 'Denis'],
    'ITA': ['Luca', 'Stefano', 'Lorenzo', 'Pietro', 'Paola', 'Sofia', 'Giulia', 'Martina', 'Chiara', 'David', 'Isabella'],
    'FR': ['Léo', 'Raphaël', 'Eden', 'Théo', 'Alice', 'Emma', 'Anna', 'Léna', 'Camille', 'Kevin', 'Lisa'],
    'BRA': ['Felipe', 'Guilherme', 'Thiago', 'Caio', 'Ana', 'Amanda', 'Fernanda', 'Leticia', 'Gabriela'],
    'ARG': ['Lucas', 'Sergio', 'Gonzalo', 'Martín', 'Camila', 'Ana', 'Laura', 'Carolina', 'Flavia'],
    'POR': ['Diogo', 'Ricardo', 'Tiago', 'Miguel', 'Inês', 'Vera', 'Raquel', 'Ana', 'Joana']
};

export default { 'country': COUNTRY, 'industry': INDUSTRY, 'postAction': POST_ACTION, 'preAction': PRE_ACTION, 'usecase': USECASE, 'name': NAME };
