import { GET, POST } from '../src/app/api/expenses/route';
import { PUT, DELETE } from '../src/app/api/expenses/[id]/route';

async function test() {
  // Test POST
  const req = new Request('http://localhost/api/expenses', {
    method: 'POST',
    body: JSON.stringify({
      amount: 100,
      description: 'Test API Expense',
      date: new Date().toISOString(),
      categoryId: 1
    })
  });

  const res = await POST(req);
  const json = await res.json();
  console.log('POST Result:', json);

  const id = json.id;

  // Test GET
  const resGet = await GET();
  const jsonGet = await resGet.json();
  console.log('GET Result:', jsonGet);

  // Test PUT
  const reqPut = new Request(`http://localhost/api/expenses/${id}`, {
    method: 'PUT',
    body: JSON.stringify({
      amount: 150,
      description: 'Updated API Expense',
      date: new Date().toISOString(),
      categoryId: 1
    })
  });

  const resPut = await PUT(reqPut, { params: Promise.resolve({ id: String(id) }) });
  const jsonPut = await resPut.json();
  console.log('PUT Result:', jsonPut);

  // Test DELETE
  const reqDel = new Request(`http://localhost/api/expenses/${id}`, {
    method: 'DELETE'
  });

  const resDel = await DELETE(reqDel, { params: Promise.resolve({ id: String(id) }) });
  const jsonDel = await resDel.json();
  console.log('DELETE Result:', jsonDel);
}

test();
