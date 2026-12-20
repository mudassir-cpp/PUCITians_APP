"""Classroom classes, roll enrollment, stream, and classwork.

Revision ID: 20261220_0003
Revises: 20261220_0002
Create Date: 2026-12-20
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision: str = "20261220_0003"
down_revision: Union[str, None] = "20261220_0002"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "classroom_classes",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("title", sa.String(length=160), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("invite_code", sa.String(length=16), nullable=False),
        sa.Column("teacher_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("teacher_name", sa.String(length=160), nullable=False),
        sa.Column("program", sa.String(length=8), nullable=False),
        sa.Column("batch", sa.Integer(), nullable=False),
        sa.Column("section", sa.String(length=1), nullable=False),
        sa.Column("is_archived", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.UniqueConstraint("invite_code", name="uq_classroom_classes_invite_code"),
    )
    op.create_index("ix_classroom_classes_title", "classroom_classes", ["title"])
    op.create_index("ix_classroom_classes_invite_code", "classroom_classes", ["invite_code"])
    op.create_index("ix_classroom_classes_teacher_id", "classroom_classes", ["teacher_id"])
    op.create_index("ix_classroom_classes_program", "classroom_classes", ["program"])
    op.create_index("ix_classroom_classes_batch", "classroom_classes", ["batch"])
    op.create_index("ix_classroom_classes_section", "classroom_classes", ["section"])
    op.create_index("ix_classroom_classes_is_archived", "classroom_classes", ["is_archived"])

    op.create_table(
        "classroom_enrollments",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("class_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("classroom_classes.id", ondelete="CASCADE"), nullable=False),
        sa.Column("student_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("source", sa.String(length=16), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.UniqueConstraint("class_id", "student_id", name="uq_classroom_enrollments_pair"),
    )
    op.create_index("ix_classroom_enrollments_class_id", "classroom_enrollments", ["class_id"])
    op.create_index("ix_classroom_enrollments_student_id", "classroom_enrollments", ["student_id"])

    op.create_table(
        "classroom_announcements",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("class_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("classroom_classes.id", ondelete="CASCADE"), nullable=False),
        sa.Column("author_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("body", sa.Text(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
    )
    op.create_index("ix_classroom_announcements_class_id", "classroom_announcements", ["class_id"])
    op.create_index("ix_classroom_announcements_author_id", "classroom_announcements", ["author_id"])
    op.create_index("ix_classroom_announcements_created_at", "classroom_announcements", ["created_at"])

    op.create_table(
        "classroom_assignments",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("class_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("classroom_classes.id", ondelete="CASCADE"), nullable=False),
        sa.Column("author_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("title", sa.String(length=160), nullable=False),
        sa.Column("details", sa.Text(), nullable=False),
        sa.Column("due_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
    )
    op.create_index("ix_classroom_assignments_class_id", "classroom_assignments", ["class_id"])
    op.create_index("ix_classroom_assignments_author_id", "classroom_assignments", ["author_id"])

    op.create_table(
        "classroom_submissions",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column(
            "assignment_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("classroom_assignments.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("student_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("body", sa.Text(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.UniqueConstraint("assignment_id", "student_id", name="uq_classroom_submissions_pair"),
    )
    op.create_index("ix_classroom_submissions_assignment_id", "classroom_submissions", ["assignment_id"])
    op.create_index("ix_classroom_submissions_student_id", "classroom_submissions", ["student_id"])

    op.create_table(
        "classroom_materials",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("class_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("classroom_classes.id", ondelete="CASCADE"), nullable=False),
        sa.Column("author_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("title", sa.String(length=160), nullable=False),
        sa.Column("details", sa.Text(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
    )
    op.create_index("ix_classroom_materials_class_id", "classroom_materials", ["class_id"])
    op.create_index("ix_classroom_materials_author_id", "classroom_materials", ["author_id"])


def downgrade() -> None:
    op.drop_table("classroom_materials")
    op.drop_table("classroom_submissions")
    op.drop_table("classroom_assignments")
    op.drop_table("classroom_announcements")
    op.drop_table("classroom_enrollments")
    op.drop_table("classroom_classes")
