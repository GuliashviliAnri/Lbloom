import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import ts from 'typescript';

const published = '11111111-1111-4111-8111-111111111111';
const draft = '22222222-2222-4222-8222-222222222222';
const visitorA = '33333333-3333-4333-8333-333333333333';
const visitorB = '44444444-4444-4444-8444-444444444444';

const origin = 'https://lbloom.example';

const day = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Tbilisi',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit'
}).format(new Date());

function fixture() {
  const visits = new Set();
  let views = 0;
  let writes = 0;

  const db = {
    from(table) {
      const filters = {};

      return {
        select() { return this; },
        eq(key, value) {
          filters[key] = value;
          return this;
        },
        async maybeSingle() {
          if (table === 'garden_stories') {
            return {
              data: filters.id === published &&
                filters.is_published === true
                ? {id: published} : null,
              error: null
            };
          }

          if (table === 'lbloom_story_view_counts') {
            return {
              data: {views},
              error: null
            };
          }

          throw Error(table);
        }
      };
    },

    async rpc(name, args) {
      assert.equal(name, 'lbloom_record_story_view');
      writes++;

      if (args.p_story_id !== published) {
        return {
          data: null,
          error: {code: 'P0002'}
        };
      }

      const key = args.p_story_id + ':' + args.p_visitor;

      if (!visits.has(key)) {
        visits.add(key);
        views++;
      }

      return {data: views, error: null};
    }
  };

  const route = {};

  const code = ts.transpileModule(
    readFileSync('app/api/story-views/route.ts', 'utf8'),
    {compilerOptions: {module: ts.ModuleKind.CommonJS}}
  ).outputText;

  runInNewContext(code, {
    exports: route,
    require(name) {
      if (name === '@supabase/supabase-js')
        return {createClient: () => db};

      if (name === '@/lib/supabase-config')
        return {
          supabaseUrl: 'https://example.com',
          supabasePublishableKey: 'test-key'
        };

      throw Error(name);
    },
    Response, Request, URL, Intl, Date
  });

  function post(
    id = published,
    visitor = day + '.' + visitorA,
    source = origin
  ) {
    return route.POST(new Request(
      origin + '/api/story-views', {
        method: 'POST',
        headers: {
          Origin: source,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({id, visitor})
      }
    ));
  }

  function get(id = published) {
    return route.GET(new Request(
      origin + '/api/story-views?id=' + id
    ));
  }

  return {post, get, writes: () => writes};
}

test('reads do not increment views; repeat visitors are deduplicated by RPC', async () => {
  const f = fixture();

  assert.equal((await (await f.get()).json()).views, 0);
  assert.equal(f.writes(), 0);

  assert.equal((await (await f.post()).json()).views, 1);
  assert.equal((await (await f.post()).json()).views, 1);

  assert.equal(
    (await (await f.post(
      published, day + '.' + visitorB
    )).json()).views, 2
  );

  assert.equal((await (await f.get()).json()).views, 2);
  assert.equal(f.writes(), 3);
});

test('invalid and cross-origin visits are rejected', async () => {
  const f = fixture();

  assert.equal(
    (await f.post(published, undefined, 'https://other.example')).status,
    403
  );

  assert.equal((await f.post(published, 'invalid')).status, 400);
  assert.equal((await f.post('invalid')).status, 400);
  assert.equal((await f.get('invalid')).status, 400);
  assert.equal(f.writes(), 0);
});

test('unpublished stories cannot receive views', async () => {
  const f = fixture();

  assert.equal((await f.post(draft)).status, 404);
  assert.equal((await f.get(draft)).status, 404);
  assert.equal((await (await f.get()).json()).views, 0);
});
