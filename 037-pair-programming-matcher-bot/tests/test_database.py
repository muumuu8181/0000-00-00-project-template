import pytest
from src.database import Database


@pytest.mark.asyncio
async def test_add_user(db_fixture: Database):
    uid = await db_fixture.add_user(123456)
    assert uid is not None
    user = await db_fixture.get_user(123456)
    assert user is not None
    assert user["discord_id"] == 123456
    assert user["is_active"] is True


@pytest.mark.asyncio
async def test_duplicate_user(db_fixture: Database):
    uid1 = await db_fixture.add_user(111111)
    uid2 = await db_fixture.add_user(111111)
    assert uid1 == uid2


@pytest.mark.asyncio
async def test_add_remove_skill(db_fixture: Database):
    uid = await db_fixture.add_user(222222)
    await db_fixture.add_skill(222222, "Python")
    skills = await db_fixture.get_skills(uid)
    assert "Python" in skills

    await db_fixture.remove_skill(222222, "Python")
    skills = await db_fixture.get_skills(uid)
    assert "Python" not in skills


@pytest.mark.asyncio
async def test_update_activity(db_fixture: Database):
    await db_fixture.add_user(333333)
    await db_fixture.update_activity(333333, False)
    user = await db_fixture.get_user(333333)
    assert user is not None
    assert user["is_active"] is False


@pytest.mark.asyncio
async def test_record_and_get_history(db_fixture: Database):
    u1 = await db_fixture.add_user(101)
    u2 = await db_fixture.add_user(102)

    await db_fixture.record_match(u1, u2)
    history1 = await db_fixture.get_history(u1)
    history2 = await db_fixture.get_history(u2)

    assert len(history1) == 1
    assert history1[0]["partner_id"] == u2
    assert len(history2) == 1
    assert history2[0]["partner_id"] == u1
