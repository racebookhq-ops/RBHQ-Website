// Netlify Function: sends a website contact-form enquiry to Pipedrive.
// Creates (or reuses) a Person and an Organisation, then adds a Lead to the
// Leads Inbox with a note of what they're interested in.
//
// Needs one Netlify environment variable (never put it in this file):
//   PIPEDRIVE_API_TOKEN  - Pipedrive > Personal preferences > API > "Your personal API token"
//
// The browser calls this at /.netlify/functions/pipedrive-lead

const API = 'https://api.pipedrive.com/v1';

// Pipedrive custom field "source" on Person (from this account's field list)
const PERSON_SOURCE_FIELD = '4be4c3f3fbc24d30eae9ee2a51b4bb630abca5ed';
const SOURCE_VALUE = 'Website';

const INTERESTS = ['One feed', 'All three feeds', 'Managed Trading Services (MTS)', 'Not sure yet'];

// Only accept submissions from our own site (and its Netlify previews)
const ALLOWED_ORIGINS = [
  /^https:\/\/(www\.)?racebookhq\.com\.au$/,
  /^https:\/\/(www\.)?racebookhq\.com$/,
  /^https:\/\/[a-z0-9-]+--golden-dodol-ae319c\.netlify\.app$/,
  /^https:\/\/golden-dodol-ae319c\.netlify\.app$/,
];

const MAX_BODY = 5000;

function respond(statusCode, body) {
  return {
    statusCode,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
    body: JSON.stringify(body),
  };
}

// Strip tags and control characters, trim and cap the length
function clean(value, max) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/<[^>]*>/g, '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

function validate(input) {
  const data = {
    first_name: clean(input.first_name, 50),
    last_name: clean(input.last_name, 50),
    email: clean(input.email, 254).toLowerCase(),
    company: clean(input.company, 100),
    interest: clean(input.interest, 60),
    source: clean(input.source, 60),
  };
  const errors = [];
  if (data.first_name.length < 2) errors.push('Invalid first name');
  if (data.last_name.length < 2) errors.push('Invalid last name');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) errors.push('Invalid email address');
  if (!INTERESTS.includes(data.interest)) data.interest = 'Not sure yet';
  return { data, errors };
}

async function pd(token, method, path, body) {
  const sep = path.includes('?') ? '&' : '?';
  const res = await fetch(`${API}${path}${sep}api_token=${encodeURIComponent(token)}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.success === false) {
    // Log status only: never log the token or the person's details
    throw new Error(`Pipedrive ${method} ${path.split('?')[0]} failed with status ${res.status}`);
  }
  return json.data;
}

async function findOrCreatePerson(token, d, orgId) {
  const found = await pd(token, 'GET',
    `/persons/search?term=${encodeURIComponent(d.email)}&fields=email&exact_match=true&limit=1`);
  const existing = found && found.items && found.items[0] && found.items[0].item;
  if (existing) return existing.id;
  const person = await pd(token, 'POST', '/persons', {
    name: `${d.first_name} ${d.last_name}`,
    email: [{ value: d.email, primary: true, label: 'work' }],
    ...(orgId ? { org_id: orgId } : {}),
    [PERSON_SOURCE_FIELD]: SOURCE_VALUE,
  });
  return person.id;
}

async function findOrCreateOrg(token, name) {
  if (!name) return null;
  const found = await pd(token, 'GET',
    `/organizations/search?term=${encodeURIComponent(name)}&fields=name&exact_match=true&limit=1`);
  const existing = found && found.items && found.items[0] && found.items[0].item;
  if (existing) return existing.id;
  const org = await pd(token, 'POST', '/organizations', { name });
  return org.id;
}

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return respond(405, { error: 'Method not allowed' });

  const origin = (event.headers && (event.headers.origin || event.headers.Origin)) || '';
  if (!ALLOWED_ORIGINS.some((re) => re.test(origin))) return respond(403, { error: 'Forbidden' });

  if (!event.body || event.body.length > MAX_BODY) return respond(400, { error: 'Invalid request' });

  let input;
  try { input = JSON.parse(event.body); } catch (e) { return respond(400, { error: 'Invalid request' }); }

  // Honeypot: real people never fill this hidden field. Pretend success.
  if (input.website) return respond(200, { ok: true });

  const { data, errors } = validate(input);
  if (errors.length) return respond(400, { error: errors.join('. ') });

  const token = process.env.PIPEDRIVE_API_TOKEN;
  if (!token) {
    console.error('PIPEDRIVE_API_TOKEN is not set in Netlify environment variables');
    return respond(500, { error: 'Not configured' });
  }

  try {
    const orgId = await findOrCreateOrg(token, data.company);
    const personId = await findOrCreatePerson(token, data, orgId);
    const title = `Website enquiry: ${data.company || `${data.first_name} ${data.last_name}`}`;
    const lead = await pd(token, 'POST', '/leads', {
      title,
      person_id: personId,
      ...(orgId ? { organization_id: orgId } : {}),
    });
    await pd(token, 'POST', '/notes', {
      lead_id: lead.id,
      content: `Website contact form (racebookhq)<br>Interested in: ${data.interest}<br>Company: ${data.company || 'Not given'}<br>Page: ${data.source || 'Home page'}`,
    });
    return respond(200, { ok: true });
  } catch (err) {
    console.error(err.message);
    return respond(502, { error: 'Could not save enquiry' });
  }
};
