import type { InputRef, TableColumnType, TableColumnsType } from "antd";
import { Divider, Table as ATable, Button, Input, Space, Spin } from "antd";
import { SearchOutlined } from "@ant-design/icons";
import { FilterDropdownProps } from "antd/es/table/interface";
import { useState, useRef } from "react";
import Highlighter from "react-highlight-words";
import { openDocument, openRecord } from "./helperFunctions";
import EventDataType from "./models/EventDataType";
import ChildEventDataType from "./models/ChildEventDataType";
import PartyDataType from "./models/PartyDataType";
import DocumentsDataType from "./models/DocumentsDataType";
import FormDocumentDataType from "./models/FormDocumentDataType";

interface TableProps {
  data: EventDataType[];
}

type DataIndex = keyof EventDataType;

const Table: React.FC<TableProps> = ({ data }) => {
  const [searchText, setSearchText] = useState("");
  const [searchedColumn, setSearchedColumn] = useState("");
  const searchInput = useRef<InputRef>(null);
  const [loading, setLoading] = useState(false);

  const handleSearch = (
    selectedKeys: string[],
    confirm: FilterDropdownProps["confirm"],
    dataIndex: DataIndex
  ) => {
    confirm();
    setSearchText(selectedKeys[0]);
    setSearchedColumn(dataIndex);
  };

  const handleReset = (clearFilters: () => void) => {
    clearFilters();
    setSearchText("");
  };

  const getColumnSearchProps = (
    dataIndex: DataIndex
  ): TableColumnType<EventDataType> => ({
    filterDropdown: ({
      setSelectedKeys,
      selectedKeys,
      confirm,
      clearFilters,
      close,
    }) => (
      <div style={{ padding: 8 }} onKeyDown={(e) => e.stopPropagation()}>
        <Input
          ref={searchInput}
          placeholder={`Search ${dataIndex}`}
          value={selectedKeys[0]}
          onChange={(e) =>
            setSelectedKeys(e.target.value ? [e.target.value] : [])
          }
          onPressEnter={() =>
            handleSearch(selectedKeys as string[], confirm, dataIndex)
          }
          style={{ marginBottom: 8, display: "block" }}
        />
        <Space>
          <Button
            type="primary"
            onClick={() =>
              handleSearch(selectedKeys as string[], confirm, dataIndex)
            }
            icon={<SearchOutlined />}
            size="small"
            style={{ width: 90 }}
          >
            Search
          </Button>
          <Button
            onClick={() => clearFilters && handleReset(clearFilters)}
            size="small"
            style={{ width: 90 }}
          >
            Reset
          </Button>
          <Button
            type="link"
            size="small"
            onClick={() => {
              confirm({ closeDropdown: false });
              setSearchText((selectedKeys as string[])[0]);
              setSearchedColumn(dataIndex);
            }}
          >
            Filter
          </Button>
          <Button
            type="link"
            size="small"
            onClick={() => {
              close();
            }}
          >
            close
          </Button>
        </Space>
      </div>
    ),
    filterIcon: (filtered: boolean) => (
      <SearchOutlined style={{ color: filtered ? "#1677ff" : undefined }} />
    ),
    onFilter: (value, record) =>
      record[dataIndex]
        .toString()
        .toLowerCase()
        .includes((value as string).toLowerCase()),
    onFilterDropdownOpenChange: (visible) => {
      if (visible) {
        setTimeout(() => searchInput.current?.select(), 100);
      }
    },
    render: (text) =>
      searchedColumn === dataIndex ? (
        <Highlighter
          highlightStyle={{ backgroundColor: "#ffc069", padding: 0 }}
          searchWords={[searchText]}
          autoEscape
          textToHighlight={text ? text.toString() : ""}
        />
      ) : (
        text
      ),
  });

  const expandedRowRender = (record: EventDataType) => {
    const childEventColumns: TableColumnsType<ChildEventDataType> = [
      { title: "ID", dataIndex: "formId", key: "formId" },
      { title: "Title", dataIndex: "title", key: "title" },
      { title: "Code", dataIndex: "code", key: "code" },
      { title: "Type", dataIndex: "type", key: "type" },
      {
        title: "Start Date",
        dataIndex: "startDate",
        key: "startDate",
        render: (date) => (date ? new Date(date).toLocaleDateString() : ""),
      },
      {
        title: "End Date",
        dataIndex: "endDate",
        key: "endDate",
        render: (date) => (date ? new Date(date).toLocaleDateString() : ""),
      },
      { title: "Outcome", dataIndex: "outcome", key: "outcome" },
      { title: "Status", dataIndex: "status", key: "status" },
      { title: "Team", dataIndex: "team", key: "team" },
      { title: "Assigned To", dataIndex: "assignedTo", key: "assignedTo" },
      { title: "Source", dataIndex: "source", key: "source" },
    ];

    const partyColumns: TableColumnsType<PartyDataType> = [
      { title: "Given Name", dataIndex: "givenName", key: "givenName" },
      { title: "Family Name", dataIndex: "familyName", key: "familyName" },
      { title: "Role", dataIndex: "role", key: "role" },
      { title: "Status", dataIndex: "status", key: "status" },
      {
        title: "Start Date",
        dataIndex: "startDate",
        key: "startDate",
        render: (date) => new Date(date).toLocaleDateString(),
      },

      {
        title: "End Date",
        dataIndex: "endDate",
        key: "endDate",
        render: (date) => (date ? new Date(date).toLocaleDateString() : ""),
      },
    ];

    const formDocumentColumns: TableColumnsType<FormDocumentDataType> = [
      { title: "Document ID", dataIndex: "documentId", key: "documentId" },
      {
        title: "Document Name",
        dataIndex: "documentName",
        key: "documentName",
        render: (text, record) => {
          // record will contain the entire document object, including docLink
          return (
            <a
              href="#" // Use record.docLink for href
              onClick={async (e) => {
                e.preventDefault();
                setLoading(true);
                await openDocument(record.documentLink); // Passing the entire record if needed
                setLoading(false);
              }}
            >
              {text}
            </a>
          );
        },
      },
      {
        title: "Form Type",
        dataIndex: "formType",
        key: "formType",
      },
      { title: "Regarding", dataIndex: "regarding", key: "regarding" },
      { title: "Centre", dataIndex: "team", key: "team" },
      {
        title: "Uploaded On",
        dataIndex: "uploadedOn",
        key: "uploadedOn",
        render: (date) => (date ? new Date(date).toLocaleDateString() : ""),
      },
    ];

    const documentColumns: TableColumnsType<DocumentsDataType> = [
      { title: "Document ID", dataIndex: "documentId", key: "documentId" },
      {
        title: "Document Name",
        dataIndex: "name",
        key: "name",
        render: (text, record) => {
          // record will contain the entire document object, including docLink
          return (
            <a
              href="#" // Use record.docLink for href
              onClick={async (e) => {
                e.preventDefault();
                setLoading(true);
                await openDocument(record.docLink); // Passing the entire record if needed
                setLoading(false);
              }}
            >
              {text}
            </a>
          );
        },
      },
      {
        title: "Form Type",
        dataIndex: "formType",
        key: "formType",
      },
      { title: "Regarding", dataIndex: "regarding", key: "regarding" },
      { title: "Centre", dataIndex: "team", key: "team" },
      // {
      //   title: "DCP Generated",
      //   dataIndex: "dcpGenerated",
      //   key: "dcpGenerated",
      // },
      {
        title: "Uploaded On",
        dataIndex: "uploadedOn",
        key: "uploadedOn",
        render: (date) => (date ? new Date(date).toLocaleDateString() : ""),
      },
      // { title: "Extension", dataIndex: "extension", key: "extension" },
      // { title: "Source", dataIndex: "source", key: "source" },
    ];

    return (
      <div className="expandedRow">
        {record.parties.length > 0 && (
          <div>
            {/* <h4 className="tableHeading">Party Details</h4> */}
            {/* <Divider style={{ margin: "4px 0" }} /> */}
            <ATable
              columns={[
                {
                  title: "",
                  dataIndex: "title",
                  key: "title",
                },
              ]}
              dataSource={[{ title: "Show party details" }]}
              pagination={false}
              expandable={{
                expandedRowRender: () => (
                  <>
                    <ATable
                      columns={partyColumns}
                      dataSource={record.parties}
                      pagination={false}
                    />
                  </>
                ),
                rowExpandable: () => true,
              }}
            />
          </div>
        )}
        {record.childEvents.length > 0 && (
          <div>
            {/* <h4 className="tableHeading">Secondary Records</h4>
            <Divider style={{ margin: "4px 0" }} /> */}
            <ATable
              columns={childEventColumns}
              dataSource={record.childEvents}
              pagination={false}
              expandable={{
                expandedRowRender: (childEvent) => (
                  <>
                    <ATable
                      columns={formDocumentColumns}
                      dataSource={childEvent.documents}
                      rowKey="documentId" // Ensure key is used as row identifier
                      pagination={false}
                    />
                  </>
                ),
                rowExpandable: (childEvent) => childEvent.documents.length > 0,
              }}
            />
          </div>
        )}

        {record.documents.length > 0 && (
          <div>
            {/* <h4 className="tableHeading">Documents</h4> */}
            {/* <Divider style={{ margin: "4px 0" }} /> */}
            <ATable
              columns={documentColumns}
              dataSource={record.documents}
              rowKey="documentId" // Ensure key is used as row identifier
              pagination={false}
            />
          </div>
        )}
      </div>
    );
  };

  const columns: TableColumnsType<EventDataType> = [
    {
      title: "ID",
      dataIndex: "id",
      key: "id",
      sorter: (a, b) => a.id.localeCompare(b.id),
      ...getColumnSearchProps("id"),
    },
    {
      title: "Title",
      dataIndex: "name",
      key: "name",
      sorter: (a, b) => a.name.localeCompare(b.name),
      ...getColumnSearchProps("name"),
      render: (name, event) => {
        return (
          <>
            {event.unifyRecordUrl ? (
              <a
                href="#"
                data-name={event.unifyEntityName}
                data-id={event.eventId}
                onClick={async (e) => {
                  //e.preventDefault();
                  const entityName = e.currentTarget.getAttribute("data-name");
                  const eventId = e.currentTarget.getAttribute("data-id");
                  setLoading(true);
                  await openRecord(entityName, eventId); // Use entityName and eventId from data attributes
                  setLoading(false);
                }}
              >
                {name}
              </a>
            ) : (
              name
            )}
          </>
        );
      },
    },
    {
      title: "Code",
      dataIndex: "barDescription",
      key: "barDescription",
      sorter: (a, b) => a.barDescription.localeCompare(b.barDescription),
      ...getColumnSearchProps("barDescription"),
    },
    {
      title: "Type",
      dataIndex: "type",
      key: "type",
      sorter: (a, b) => a.type.localeCompare(b.type),
      ...getColumnSearchProps("type"),
    },
    {
      title: "Start Date",
      dataIndex: "startDate",
      key: "startDate",
      sorter: (a, b) =>
        (a.startDate.toString() == ""
          ? new Date().getTime()
          : a.startDate.getTime()) -
        (b.startDate.toString() == ""
          ? new Date().getTime()
          : b.startDate.getTime()),
      render: (date) => (date ? new Date(date).toLocaleDateString() : ""),
      defaultSortOrder: "descend",
    },
    {
      title: "End Date",
      dataIndex: "endDate",
      key: "endDate",
      sorter: (a, b) => {
        if (!a.endDate && !b.endDate) return 0; // Both are null
        if (!a.endDate) return 1; // Place nulls at the beginning
        if (!b.endDate) return -1; // Place nulls at the beginning

        // Convert to Date objects for comparison
        const dateA = new Date(a.endDate).getTime();
        const dateB = new Date(b.endDate).getTime();

        return dateA - dateB; // Sort dates in ascending order
      },
      render: (date) => (date ? new Date(date).toLocaleDateString() : ""),
    },
    {
      title: "Outcome",
      dataIndex: "outcome",
      key: "outcome",
      sorter: (a, b) => a.outcome.localeCompare(b.outcome),
      ...getColumnSearchProps("outcome"),
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      sorter: (a, b) => a.status.localeCompare(b.status),
      ...getColumnSearchProps("status"),
    },
    {
      title: "Team",
      dataIndex: "team",
      key: "team",
      sorter: (a, b) => a.team.localeCompare(b.team),
      ...getColumnSearchProps("team"),
    },
    {
      title: "Assigned To",
      dataIndex: "assignedTo",
      key: "assignedTo",
      sorter: (a, b) => a.assignedTo.localeCompare(b.assignedTo),
      ...getColumnSearchProps("assignedTo"),
    },
    {
      title: "Business Unit",
      dataIndex: "domain",
      key: "domain",
      sorter: (a, b) => a.domain.localeCompare(b.domain),
      ...getColumnSearchProps("domain"),
    },
    {
      title: "Source",
      dataIndex: "source",
      key: "source",
      sorter: (a, b) => a.source.localeCompare(b.source),
      ...getColumnSearchProps("source"),
    },
  ];

  return (
    <div style={{ position: "relative" }}>
      {loading && (
        <div className="loadingOverlay">
          <Spin />
        </div>
      )}
      <ATable
        columns={columns}
        expandable={{
          expandedRowRender,
          rowExpandable: (record) =>
            record.childEvents.length > 0 ||
            record.parties.length > 0 ||
            record.documents.length > 0,
        }}
        dataSource={data.map((doc) => ({
          ...doc,
          key: doc.eventId,
        }))}
        size="middle"
        pagination={false}
      />
    </div>
  );
};

export default Table;
