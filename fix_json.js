import fs from 'fs';

const filePath = 'src/i18n/en.json';
const content = fs.readFileSync(filePath, 'utf8');
try {
    const json = JSON.parse(content);
    fs.writeFileSync(filePath, JSON.stringify(json, null, 2));
    console.log('Successfully fixed JSON');
} catch (e) {
    console.error('Error parsing JSON:', e);
}
