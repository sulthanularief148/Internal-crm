import { NextResponse } from 'next/server';
import { getPool } from '@/lib/db';
import { authenticateTenant, unauthorizedResponse } from "@/lib/auth";

export async function GET(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    const pool = getPool();
    if (!pool) return NextResponse.json({ projects: [] }, { status: 200 });

    if (id) {
      const [rows]: any = await pool.execute(`SELECT * FROM projects WHERE id = ?`, [id]);
      return NextResponse.json({ project: rows[0] }, { status: 200 });
    }

    const [rows]: any = await pool.execute(`SELECT * FROM projects ORDER BY id DESC`);
    return NextResponse.json({ projects: rows }, { status: 200 });
  } catch (err: any) {
    return NextResponse.json({ message: 'Error retrieving projects.' }, { status: 500 });
  }
}

export async function POST(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    const data = await req.json();
    const { action, contract_id, manager } = data;

    const pool = getPool();
    if (!pool) throw new Error('No DB pool');
    const timestamp = new Date().toISOString();

    if (action === 'convert' && contract_id) {
      // 1. Fetch Contract to get sow_id and company_research_id
      const [contracts]: any = await pool.execute(`SELECT * FROM contracts WHERE id = ?`, [contract_id]);
      if (contracts.length === 0) return NextResponse.json({ message: 'Contract not found' }, { status: 404 });
      const contract = contracts[0];

      // 2. Insert new Project
      const projectName = `Project for Contract ${contract.contract_number}`;
      const [projResult]: any = await pool.execute(`
        INSERT INTO projects (contract_id, sow_id, proposal_id, company_research_id, project_name, manager, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `, [contract.id, contract.sow_id, contract.proposal_id, contract.company_research_id, projectName, manager || 'Unassigned', timestamp, timestamp]);
      
      const newProjectId = projResult.insertId;

      // 3. Migrate Milestones and Tasks if SOW exists
      if (contract.sow_id) {
        const [sowMilestones]: any = await pool.execute(`SELECT * FROM sow_milestones WHERE sow_id = ? ORDER BY sort_order ASC`, [contract.sow_id]);
        
        for (const sm of sowMilestones) {
          const [mileResult]: any = await pool.execute(`
            INSERT INTO project_milestones (project_id, phase_name, description, status, sort_order)
            VALUES (?, ?, ?, 'Pending', ?)
          `, [newProjectId, sm.phase_name, sm.description, sm.sort_order]);

          const newMilestoneId = mileResult.insertId;

          // Migrate tasks for this milestone
          const [sowTasks]: any = await pool.execute(`SELECT * FROM sow_tasks WHERE milestone_id = ? ORDER BY sort_order ASC`, [sm.id]);
          for (const st of sowTasks) {
            await pool.execute(`
              INSERT INTO project_tasks (milestone_id, task_title, description, priority, assignee, status, estimated_hours, sort_order)
              VALUES (?, ?, ?, ?, ?, 'To Do', ?, ?)
            `, [newMilestoneId, st.task_name, st.subtasks_json, st.priority, st.owner, st.estimated_hours, st.sort_order]);
          }
        }
      }

      return NextResponse.json({ success: true, project_id: newProjectId }, { status: 201 });
    }

    return NextResponse.json({ message: 'Invalid action.' }, { status: 400 });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ message: 'Error creating project.' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
    const auth = await authenticateTenant(req);
    if (!auth) return unauthorizedResponse();
    const tenantId = auth.organization_id;
  try {
    

    const data = await req.json();
    const { id, status, health, priority, completion_percentage, manager, target_end_date, start_date } = data;

    if (!id) return NextResponse.json({ message: 'ID required.' }, { status: 400 });

    const pool = getPool();
    if (!pool) throw new Error('No DB pool');
    const timestamp = new Date().toISOString();

    let query = 'UPDATE projects SET updated_at = ?';
    const params: any[] = [timestamp];

    if (status !== undefined) { query += ', status = ?'; params.push(status); }
    if (health !== undefined) { query += ', health = ?'; params.push(health); }
    if (priority !== undefined) { query += ', priority = ?'; params.push(priority); }
    if (completion_percentage !== undefined) { query += ', completion_percentage = ?'; params.push(completion_percentage); }
    if (manager !== undefined) { query += ', manager = ?'; params.push(manager); }
    if (start_date !== undefined) { query += ', start_date = ?'; params.push(start_date); }
    if (target_end_date !== undefined) { query += ', target_end_date = ?'; params.push(target_end_date); }

    query += ' WHERE id = ?';
    params.push(id);

    await pool.execute(query, params);

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (err: any) {
    return NextResponse.json({ message: 'Error updating project.' }, { status: 500 });
  }
}
