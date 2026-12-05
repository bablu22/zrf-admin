"use client";

import { useBNPTable } from "@/hooks/useTable";
import { GradientCard } from "@/styles/tableStyle";
import { EnhancedTableProps } from "@/types/table";
import { Fade, Box, alpha, useTheme } from "@mui/material";
import React, { useEffect, useMemo, useState } from "react";
import {
  ColumnVisibilityMenu,
  ErrorState,
  FilterMenu,
  LoadingOverlay,
  PaginationSection,
  TableSection,
} from "./TableAction";
import { ToolbarSection } from "./ToolbarSection";
import { BulkActionsSection } from "./BulkActionsSection";

const BNPTable: React.FC<EnhancedTableProps> = ({
  title,
  subtitle,
  columns,
  data,
  loading = false,
  error,
  rowCount,
  page = 0,
  rowsPerPage = 10,
  onPageChange,
  onRowsPerPageChange,
  onRefresh,
  onExport,
  onPrint,
  exportOptions,
  onAdd,
  onSortChange,
  onSearchChange,
  onFilterChange,
  onClearFilters,
  rowActions = [],
  bulkActions = [],
  selectable = false,
  searchable = true,
  filterable = true,
  sortable = true,
  pagination = true,
  serverSideSorting = false,
  emptyStateMessage = "No data available",
  className,
  idField = "id",
  defaultSortColumn = "",
  defaultSortDirection = "asc",
  height,
  maxHeight = "70vh",
  stickyHeader = true,
  dense = false,
  striped = true,
  hover = true,
  showToolbar = true,
  customToolbar,
  elevation = 0,
  borderRadius = 1,
  cardSx = {},
  headerBackgroundColor,
  showRowNumbers = false,
  rowNumberHeader = "#",
  actionColumnWidth = 120,
  actionMenuLabel = "Actions",
  loadingOverlay = true,
  fadeIn = true,
}) => {
  const theme = useTheme();

  const {
    // State
    searchTerm,
    selectedRows,
    selectedData,
    clearSelection,
    sortColumn,
    sortDirection,
    filterAnchor,
    columnMenuAnchor,
    actionMenuAnchor,
    currentRow,
    columnVisibility,
    filters,
    pageState,
    rowsPerPageState,

    // Processed data
    processedData,
    paginatedData,
    totalRowCount,

    // Separated actions
    directActions,
    menuActions,

    // Event handlers
    handleSort,
    handleSelectAll,
    handleSelectRow,
    handleChangePage,
    handleChangeRowsPerPage,
    handleFilterChange,
    handleClearFilters,
    handleToggleColumnVisibility,
    handleRowAction,
    handleBulkAction,
    handleActionMenuClick,
    handleActionMenuClose,
    handleSearchChange,
    handleClearSearch,
    setFilterAnchor,
    setColumnMenuAnchor,

    getVisibleColumns,
    colSpanCount,

    renderCellContent,
  } = useBNPTable({
    columns,
    data,
    page,
    rowsPerPage,
    onPageChange,
    onRowsPerPageChange,
    onSortChange,
    onSearchChange,
    onFilterChange,
    onClearFilters,
    rowCount,
    rowActions,
    bulkActions,
    selectable,
    serverSideSorting,
    idField,
    defaultSortColumn,
    defaultSortDirection,
    sortable,
    pagination,
    searchable,
    filterable,
    striped,
    hover,
    dense,
    showRowNumbers,
    actionColumnWidth,
    actionMenuLabel,
  });

  if (loading && loadingOverlay) {
    return <LoadingOverlay loading={loading} theme={theme} height={height} />;
  }

  if (error) {
    return (
      <ErrorState
        error={error}
        onRefresh={onRefresh}
        theme={theme}
        height={height}
        borderRadius={borderRadius}
        cardSx={cardSx}
        elevation={elevation}
      />
    );
  }
  const isAutoHeight = height === 'auto' || !height;
  return (
    <Fade in={true} timeout={500}>
      <GradientCard
        className={className}
        sx={{
          height: isAutoHeight ? 'auto' : height,
          overflow: 'hidden',
          width: '100%',
          maxWidth: '100%',
          minHeight: isAutoHeight ? 'auto' : undefined,

          borderRadius,
          ...cardSx,
        }}
        elevation={elevation}
      >
        {/* Toolbar */}
        {showToolbar && (
          <ToolbarSection
            title={title}
            subtitle={subtitle}
            customToolbar={customToolbar}
            searchable={searchable}
            filterable={filterable}
            serverSideSorting={serverSideSorting}
            searchTerm={searchTerm}
            onSearchChange={handleSearchChange}
            onClearSearch={handleClearSearch}
            filters={filters}
            setFilterAnchor={setFilterAnchor}
            setColumnMenuAnchor={setColumnMenuAnchor}
            onAdd={onAdd}
            onRefresh={onRefresh}
            onExport={onExport}
            onPrint={onPrint}
            exportOptions={exportOptions}
            theme={theme}
          />
        )}

        {/* Bulk actions */}
        {selectable && selectedRows.length > 0 && (
          <BulkActionsSection
            selectedRows={selectedRows}
            selectedData={selectedData}
            bulkActions={bulkActions}
            handleBulkAction={handleBulkAction}
            onClearSelection={clearSelection}
            theme={theme}
          />
        )}

        {/* Table */}
        <TableSection
          columns={columns}
          paginatedData={paginatedData}
          columnVisibility={columnVisibility}
          sortColumn={sortColumn}
          sortDirection={sortDirection}
          selectedRows={selectedRows}
          selectable={selectable}
          showRowNumbers={showRowNumbers}
          rowNumberHeader={rowNumberHeader}
          rowActions={rowActions}
          directActions={directActions}
          menuActions={menuActions}
          actionMenuAnchor={actionMenuAnchor}
          currentRow={currentRow}
          actionMenuLabel={actionMenuLabel}
          actionColumnWidth={actionColumnWidth}
          handleSort={handleSort}
          handleSelectAll={handleSelectAll}
          handleSelectRow={handleSelectRow}
          handleActionMenuClick={handleActionMenuClick}
          handleActionMenuClose={handleActionMenuClose}
          handleRowAction={handleRowAction}
          renderCellContent={renderCellContent}
          idField={idField}
          emptyStateMessage={emptyStateMessage}
          searchTerm={searchTerm}
          filters={filters}
          handleClearFilters={handleClearFilters}
          theme={theme}
          maxHeight={isAutoHeight ? 'none' : maxHeight}
          stickyHeader={stickyHeader}
          dense={dense}
          striped={striped}
          hover={hover}
          pageState={pageState}
          rowsPerPageState={rowsPerPageState}
          colSpanCount={colSpanCount}
        />

        {/* Pagination */}
        {pagination && (
          <PaginationSection
            serverSideSorting={serverSideSorting}
            totalRowCount={totalRowCount}
            processedData={processedData}
            rowsPerPageState={rowsPerPageState}
            pageState={pageState}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
          />
        )}

        {/* Filter menu */}
        <FilterMenu
          filterAnchor={filterAnchor}
          setFilterAnchor={setFilterAnchor}
          columns={columns}
          columnVisibility={columnVisibility}
          filters={filters}
          handleFilterChange={handleFilterChange}
          handleClearFilters={handleClearFilters}
          searchTerm={searchTerm}
          theme={theme}
        />

        {/* Column visibility menu */}
        <ColumnVisibilityMenu
          columnMenuAnchor={columnMenuAnchor}
          setColumnMenuAnchor={setColumnMenuAnchor}
          columns={columns}
          columnVisibility={columnVisibility}
          handleToggleColumnVisibility={handleToggleColumnVisibility}
          theme={theme}
        />
      </GradientCard>
    </Fade>
  );
};

export default BNPTable;
