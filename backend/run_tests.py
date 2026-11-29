"""Manual integration test runner (no pytest required)."""
import os, sys, tempfile

sys.path.insert(0, os.path.dirname(__file__))

from fastapi.testclient import TestClient
from app.config import Settings
from app.database import DatabaseManager, set_db_manager
from app.main import create_app

def run_tests():
    tmp = tempfile.mkdtemp()
    db_file = os.path.join(tmp, 'test.db')
    settings = Settings(db_backend='sqlite', sqlite_path=db_file, auto_seed_demo=True)
    manager = DatabaseManager(settings)
    set_db_manager(manager)
    app = create_app()

    passed = 0
    failed = 0

    with TestClient(app) as client:
        # Test 1: Health
        try:
            r = client.get('/health')
            assert r.status_code == 200
            assert r.json()['status'] == 'ok'
            print('PASS [1] /health returns ok')
            passed += 1
        except Exception as e:
            print(f'FAIL [1] /health: {e}')
            failed += 1

        # Test 2: Workspaces seeded with auto_seed_demo=True
        try:
            r = client.get('/api/workspaces')
            ws_list = r.json()
            assert len(ws_list) == 1
            ws_id = ws_list[0]['id']
            ws_name = ws_list[0]['name']
            print(f'PASS [2] Workspace seeded: "{ws_name}" (id={ws_id})')
            passed += 1
        except Exception as e:
            print(f'FAIL [2] workspace list: {e}')
            ws_id = 1
            failed += 1

        # Test 3: Graph endpoint
        try:
            r = client.get(f'/api/workspaces/{ws_id}/graph')
            assert r.status_code == 200
            data = r.json()
            nodes_count = len(data['nodes'])
            edges_count = len(data['edges'])
            groups_count = len(data['groups'])
            print(f'PASS [3] Graph: {nodes_count} nodes, {edges_count} edges, {groups_count} groups')
            passed += 1
        except Exception as e:
            print(f'FAIL [3] graph: {e}')
            failed += 1

        # Test 4: Create workspace
        try:
            r = client.post('/api/workspaces', json={'name': 'Lab Test'})
            assert r.status_code == 201
            new_ws_id = r.json()['id']
            print(f'PASS [4] Created workspace id={new_ws_id}')
            passed += 1
        except Exception as e:
            print(f'FAIL [4] create workspace: {e}')
            new_ws_id = None
            failed += 1

        # Test 5: Dossier export (empty workspace)
        if new_ws_id:
            try:
                r = client.get(
                    f'/api/workspaces/{new_ws_id}/export?question=Test+question&constraints=Latency+%3C+30ms'
                )
                assert r.status_code == 200
                md = r.text
                assert '# ResearchGraph Research Dossier' in md
                assert 'Test question' in md
                assert 'Latency' in md
                assert 'Not enough evidence to compare' in md
                print(f'PASS [5] Dossier export ({len(md)} chars) - all required sections present')
                passed += 1
            except Exception as e:
                print(f'FAIL [5] dossier export: {e}')
                failed += 1

        # Test 6: Create group, node, delete workspace (cascade)
        try:
            r2 = client.post('/api/workspaces', json={'name': 'Cascade Test'})
            assert r2.status_code == 201
            cws_id = r2.json()['id']

            grp = client.post('/api/groups', json={'workspace_id': cws_id, 'name': 'NLP', 'color': 'purple'})
            assert grp.status_code == 201
            grp_id = grp.json()['id']

            nd = client.post('/api/nodes', json={
                'workspace_id': cws_id, 'type': 'paper', 'title': 'Transformer Study',
                'group_id': grp_id, 'tags': ['NLP']
            })
            assert nd.status_code == 201
            node_id = nd.json()['id']

            # Delete group: node.group_id becomes NULL
            del_grp = client.delete(f'/api/groups/{grp_id}')
            assert del_grp.status_code == 204
            node_after = client.get(f'/api/nodes/{node_id}')
            assert node_after.status_code == 200
            assert node_after.json()['group_id'] is None

            # Delete workspace: cascades to nodes
            del_ws = client.delete(f'/api/workspaces/{cws_id}')
            assert del_ws.status_code == 204
            r3 = client.get(f'/api/workspaces/{cws_id}')
            assert r3.status_code == 404

            print(f'PASS [6] Group create, node create, group delete (cascade NULL), workspace delete (cascade 404)')
            passed += 1
        except Exception as e:
            print(f'FAIL [6] cascade test: {e}')
            failed += 1

        # Test 7: Clusterer skips when < 2 sources
        try:
            r4 = client.post('/api/workspaces', json={'name': 'Empty Cluster Test'})
            ecws_id = r4.json()['id']
            # Cluster with 0 nodes
            r5 = client.post('/api/ingest/cluster', json={'workspace_id': ecws_id})
            assert r5.status_code == 200
            result = r5.json()
            assert result.get('groups') == [] or len(result.get('groups', [])) == 0
            assert result.get('suggested_links') == [] or len(result.get('suggested_links', [])) == 0
            print(f'PASS [7] Clusterer returns empty groups/links for 0 sources')
            passed += 1
        except Exception as e:
            print(f'FAIL [7] clusterer empty: {e}')
            failed += 1

    print()
    print(f'=== RESULTS: {passed} PASSED, {failed} FAILED ===')
    return failed == 0

if __name__ == '__main__':
    success = run_tests()
    sys.exit(0 if success else 1)
