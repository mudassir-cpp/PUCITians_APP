"""Class timetable slots and private mark sheets.

Revision ID: 20261220_0004
Revises: 20261220_0003
Create Date: 2026-12-20
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision: str = "20261220_0004"
down_revision: Union[str, None] = "20261220_0003"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "classroom_sessions",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("class_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("classroom_classes.id", ondelete="CASCADE"), nullable=False),
        sa.Column("weekday", sa.Integer(), nullable=False),
        sa.Column("starts_at", sa.String(length=8), nullable=False),
        sa.Column("ends_at", sa.String(length=8), nullable=False),
        sa.Column("room", sa.String(length=80), nullable=True),
        sa.Column("note", sa.String(length=160), nullable=True),
    )
    op.create_index("ix_classroom_sessions_class_id", "classroom_sessions", ["class_id"])
    op.create_index("ix_classroom_sessions_weekday", "classroom_sessions", ["weekday"])

    op.create_table(
        "classroom_mark_columns",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("class_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("classroom_classes.id", ondelete="CASCADE"), nullable=False),
        sa.Column("name", sa.String(length=80), nullable=False),
        sa.Column("max_score", sa.Numeric(6, 2), nullable=False),
        sa.Column("position", sa.Integer(), nullable=False),
    )
    op.create_index("ix_classroom_mark_columns_class_id", "classroom_mark_columns", ["class_id"])

    op.create_table(
        "classroom_mark_entries",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column(
            "column_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("classroom_mark_columns.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("roll_number", sa.String(length=32), nullable=False),
        sa.Column("student_name", sa.String(length=160), nullable=False),
        sa.Column("score", sa.Numeric(6, 2), nullable=True),
        sa.UniqueConstraint("column_id", "roll_number", name="uq_classroom_mark_entries_roll"),
    )
    op.create_index("ix_classroom_mark_entries_column_id", "classroom_mark_entries", ["column_id"])
    op.create_index("ix_classroom_mark_entries_roll_number", "classroom_mark_entries", ["roll_number"])


def downgrade() -> None:
    op.drop_table("classroom_mark_entries")
    op.drop_table("classroom_mark_columns")
    op.drop_table("classroom_sessions")
